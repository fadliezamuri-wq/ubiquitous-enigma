"""Speech-to-text with word timestamps (faster-whisper, runs fully offline after first download)."""

from __future__ import annotations

import json
import os
from dataclasses import asdict, dataclass, field


@dataclass
class Word:
    start: float
    end: float
    text: str


@dataclass
class Segment:
    start: float
    end: float
    text: str
    words: list[Word] = field(default_factory=list)


def transcribe(path: str, model_size: str = "small", language: str | None = None,
               cache_dir: str | None = None, log=print) -> list[Segment]:
    """Return sentence-level segments with per-word timing.

    Results are cached next to the output so re-running with new render settings is instant.
    """
    cache = None
    if cache_dir:
        os.makedirs(cache_dir, exist_ok=True)
        stamp = f"{os.path.getsize(path)}-{int(os.path.getmtime(path))}-{model_size}-{language or 'auto'}"
        cache = os.path.join(cache_dir, f"transcript-{stamp}.json")
        if os.path.exists(cache):
            log("  guna transkrip dari cache")
            return load_segments(cache)

    try:
        from faster_whisper import WhisperModel
    except ImportError as exc:  # pragma: no cover - depends on env
        raise RuntimeError("faster-whisper belum install: pip install faster-whisper") from exc

    log(f"  muat model Whisper '{model_size}' (kali pertama akan download)...")
    model = WhisperModel(model_size, device="auto", compute_type="int8")
    raw, info = model.transcribe(
        path, language=language, word_timestamps=True, vad_filter=True,
        vad_parameters={"min_silence_duration_ms": 400},
    )
    log(f"  bahasa dikesan: {info.language} ({info.language_probability:.0%})")
    segments: list[Segment] = []
    for seg in raw:
        words = [Word(float(w.start), float(w.end), w.word.strip()) for w in (seg.words or []) if w.word.strip()]
        segments.append(Segment(float(seg.start), float(seg.end), seg.text.strip(), words))
    if cache:
        save_segments(segments, cache)
    return segments


def save_segments(segments: list[Segment], path: str) -> None:
    with open(path, "w", encoding="utf-8") as fh:
        json.dump([asdict(s) for s in segments], fh, ensure_ascii=False, indent=1)


def load_segments(path: str) -> list[Segment]:
    with open(path, encoding="utf-8") as fh:
        data = json.load(fh)
    return [Segment(d["start"], d["end"], d["text"], [Word(**w) for w in d.get("words", [])]) for d in data]


def words_between(segments: list[Segment], start: float, end: float) -> list[Word]:
    return [w for s in segments for w in s.words if w.end > start and w.start < end]
