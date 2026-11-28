"""Pick the moments worth posting.

This is the "editor's eye": every candidate window is scored on what makes a short
hold attention — a hook in the first seconds, energy and variation in the audio,
dense speech with little dead air, a clean ending on a finished sentence, and a
healthy pace of visual cuts.
"""

from __future__ import annotations

import re
from collections import Counter
from dataclasses import dataclass, field

import numpy as np

from .transcribe import Segment

HOOK_PATTERNS = [
    # Malay
    r"\bkenapa\b", r"\bmacam ?mana\b", r"\bbagaimana\b", r"\bapa (yang|jadi)\b", r"\brahsia\b",
    r"\bjangan\b", r"\bsilap\b", r"\bkesilapan\b", r"\bpercaya tak\b", r"\btahu tak\b", r"\bsebenarnya\b",
    r"\bpaling\b", r"\bterbaik\b", r"\bteruk\b", r"\bgila\b", r"\bwajib\b", r"\bpenting\b", r"\btips?\b",
    r"\bcara\b", r"\bpertama kali\b", r"\btak sangka\b", r"\bterkejut\b", r"\bakhirnya\b", r"\bbetul ke\b",
    # English
    r"\bwhy\b", r"\bhow (to|do|did)\b", r"\bsecret\b", r"\bnever\b", r"\bstop\b", r"\bmistake\b",
    r"\bthe (best|worst)\b", r"\bnobody\b", r"\bhere'?s\b", r"\bwhat if\b", r"\bimagine\b", r"\btruth\b",
    r"\bcrazy\b", r"\binsane\b", r"\bfinally\b", r"\byou need\b",
]
_HOOK_RE = re.compile("|".join(HOOK_PATTERNS), re.IGNORECASE)

STOPWORDS = set("""
yang dan di ke dari ini itu untuk dengan pada adalah ada tak tidak saya aku kau kamu awak dia kita kami
mereka nak dah lah pun je ja kan tu ni macam sebab kalau tapi atau juga lagi akan boleh dalam oleh
bila mana apa siapa sangat banyak semua satu dua jadi buat cakap kata orang benda okay ok ya eh ah
the a an and or but of to in on at for with is are was were be been it this that you i we they he she
my your our their so just like really very do does did have has had not no yes what when where how
there here then than can will would could should about into from up out if as by me him them us
""".split())


@dataclass
class Signals:
    """Per-second analysis of the source video."""

    loudness: np.ndarray            # z-scored loudness per second
    silent: np.ndarray              # bool per second
    cuts: list[float]               # scene-change timestamps
    duration: float


@dataclass
class Clip:
    start: float
    end: float
    score: float
    reasons: dict[str, float] = field(default_factory=dict)
    text: str = ""
    hook: str = ""

    @property
    def duration(self) -> float:
        return self.end - self.start


def audio_signals(audio: np.ndarray, sr: int, duration: float, cuts: list[float]) -> Signals:
    n = max(1, int(np.ceil(duration)))
    hop = sr // 4
    frames = len(audio) // hop
    if frames == 0:
        return Signals(np.zeros(n), np.ones(n, bool), cuts, duration)
    rms = np.sqrt(np.mean(audio[: frames * hop].reshape(frames, hop) ** 2, axis=1) + 1e-10)
    db = 20 * np.log10(rms)
    per_sec = np.full(n, db.min())
    usable = min(n, frames // 4)
    per_sec[:usable] = db[: usable * 4].reshape(usable, 4).mean(axis=1)
    floor = np.percentile(db, 10)
    silent = per_sec < max(floor + 6, -50)
    std = per_sec.std() or 1.0
    return Signals((per_sec - per_sec.mean()) / std, silent, cuts, duration)


def _window(arr: np.ndarray, start: float, end: float) -> np.ndarray:
    a, b = int(start), max(int(start) + 1, int(np.ceil(end)))
    return arr[a:b] if a < len(arr) else arr[-1:]


def hook_strength(text: str) -> float:
    text = text.strip()
    if not text:
        return 0.0
    score = min(len(_HOOK_RE.findall(text)), 2) * 0.35
    if "?" in text:
        score += 0.3
    if re.search(r"\d", text):
        score += 0.15
    if "!" in text:
        score += 0.1
    return min(score, 1.0)


def score_window(start: float, end: float, sig: Signals, text: str = "", hook_text: str = "",
                 word_count: int = 0, ends_clean: bool = False, target: float = 35.0) -> Clip:
    dur = end - start
    loud = _window(sig.loudness, start, end)
    silent = _window(sig.silent, start, end)
    reasons: dict[str, float] = {}

    reasons["energy"] = float(np.clip((loud.mean() + 1.0) / 2.5, 0, 1))
    reasons["peaks"] = float(np.clip((np.percentile(loud, 90) + 0.5) / 2.5, 0, 1))
    reasons["dynamics"] = float(np.clip(loud.std() / 1.2, 0, 1))
    reasons["dead_air"] = -float(silent.mean())
    # the first 3 seconds decide whether people swipe away
    reasons["opening"] = float(np.clip((_window(sig.loudness, start, start + 3).mean() + 1.0) / 2.5, 0, 1))
    if word_count:
        wps = word_count / dur
        reasons["pace"] = float(np.exp(-((wps - 3.0) ** 2) / 2.0))
    reasons["hook"] = hook_strength(hook_text)
    reasons["clean_end"] = 1.0 if ends_clean else 0.0
    cut_rate = sum(start <= c < end for c in sig.cuts) / dur
    reasons["visual_pace"] = float(np.exp(-((cut_rate - 0.25) ** 2) / 0.08)) if sig.cuts else 0.3
    reasons["length_fit"] = float(np.exp(-((dur - target) ** 2) / (2 * 12.0 ** 2)))

    weights = {"energy": 1.0, "peaks": 0.6, "dynamics": 0.3, "dead_air": 1.5, "opening": 0.8, "pace": 1.0,
               "hook": 1.6, "clean_end": 0.6, "visual_pace": 0.4, "length_fit": 0.5}
    score = sum(weights[k] * v for k, v in reasons.items())
    return Clip(round(start, 2), round(end, 2), round(score, 3), reasons, text, hook_text)


def candidates_from_transcript(segments: list[Segment], sig: Signals, min_len: float,
                               max_len: float, target: float) -> list[Clip]:
    out: list[Clip] = []
    for i, first in enumerate(segments):
        words = 0
        texts: list[str] = []
        for j in range(i, len(segments)):
            seg = segments[j]
            if j > i and seg.start - segments[j - 1].end > 2.5:
                break  # long pause: the thought ended
            texts.append(seg.text)
            words += len(seg.words) or len(seg.text.split())
            start = max(0.0, first.start - 0.15)
            end = min(sig.duration, seg.end + 0.35)
            dur = end - start
            if dur > max_len:
                break
            if dur >= min_len:
                hook = _first_seconds(segments[i:j + 1], first.start, 4.0)
                ends_clean = bool(re.search(r"[.!?…]\s*$", seg.text))
                out.append(score_window(start, end, sig, " ".join(texts), hook, words, ends_clean, target))
    return out


def _first_seconds(segments: list[Segment], start: float, secs: float) -> str:
    words = [w.text for s in segments for w in s.words if w.start < start + secs]
    if words:
        return " ".join(words)
    return segments[0].text if segments else ""


def candidates_from_audio(sig: Signals, min_len: float, max_len: float, target: float) -> list[Clip]:
    """Fallback without speech: windows that start and end on quiet moments."""
    quiet = np.flatnonzero(sig.silent).astype(float)
    out = []
    step = 2.0
    t = 0.0
    while t + min_len <= sig.duration:
        for length in (min_len, target, max_len):
            end = min(sig.duration, t + length)
            near = quiet[(quiet >= end - 4) & (quiet <= end + 4)]
            if len(near):
                end = float(near[np.argmin(abs(near - end))]) + 0.5
            end = min(end, sig.duration)
            if min_len <= end - t <= max_len:
                out.append(score_window(t, end, sig, target=target))
        t += step
    return out


def select(cands: list[Clip], count: int, min_gap: float = 1.0) -> list[Clip]:
    """Greedy non-overlapping pick of the best windows."""
    chosen: list[Clip] = []
    for clip in sorted(cands, key=lambda c: c.score, reverse=True):
        if all(clip.end + min_gap <= c.start or clip.start >= c.end + min_gap for c in chosen):
            chosen.append(clip)
            if len(chosen) == count:
                break
    return sorted(chosen, key=lambda c: c.start)


def find_highlights(sig: Signals, segments: list[Segment] | None, count: int = 3,
                    min_len: float = 20.0, max_len: float = 59.0, target: float = 35.0) -> list[Clip]:
    max_len = min(max_len, sig.duration)
    min_len = min(min_len, max_len)
    cands = candidates_from_transcript(segments, sig, min_len, max_len, target) if segments else []
    if not cands:
        cands = candidates_from_audio(sig, min_len, max_len, target)
    if not cands:
        return [score_window(0, max_len, sig, target=target)]
    return select(cands, count)


# ---------- packaging: titles & hashtags ----------

def keywords(text: str, n: int = 6) -> list[str]:
    tokens = [t for t in re.findall(r"[a-zA-Z][a-zA-Z'-]{2,}", text.lower()) if t not in STOPWORDS]
    return [w for w, _ in Counter(tokens).most_common(n)]


def suggest_title(clip: Clip, max_words: int = 8) -> str:
    source = clip.hook or clip.text
    sentence = re.split(r"(?<=[.!?])\s+", source.strip())[0] if source else ""
    words = sentence.split()
    if not words:
        return "Tonton sampai habis 👀"
    title = " ".join(words[:max_words]).rstrip(",.;:")
    if len(words) > max_words:
        title += "..."
    return title[0].upper() + title[1:]


def suggest_hashtags(clip: Clip, extra: list[str] | None = None) -> list[str]:
    tags = ["#shorts", "#fyp", "#viral"]
    tags += [f"#{k.replace('-', '').replace(chr(39), '')}" for k in keywords(clip.text, 5)]
    tags += [t if t.startswith("#") else f"#{t}" for t in (extra or [])]
    seen, out = set(), []
    for t in tags:
        if t.lower() not in seen:
            seen.add(t.lower())
            out.append(t)
    return out[:10]
