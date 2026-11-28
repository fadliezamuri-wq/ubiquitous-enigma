"""End-to-end: long video in, ready-to-post shorts out."""

from __future__ import annotations

import json
import os
import shutil

import numpy as np
from dataclasses import asdict, dataclass, field

from . import captions, highlights, media, reframe, render
from .transcribe import Segment, transcribe, words_between


@dataclass
class Options:
    count: int = 3
    min_len: float = 20.0
    max_len: float = 59.0
    target_len: float = 35.0
    language: str | None = None        # e.g. "ms", "en"; None = auto-detect
    model: str = "small"               # whisper size: tiny/base/small/medium/large-v3
    transcribe: bool = True
    captions: bool = True
    caption_style: str = "bold"
    hook: bool = True
    reframe: str = "auto"              # auto/track/center/blur/fill
    grade: bool = True
    preset: str = "medium"
    crf: int = 18
    hashtags: list[str] = field(default_factory=list)
    clips: list[tuple[float, float]] | None = None   # manual override of start/end


def process(src: str, out_dir: str, opts: Options, log=print, progress=lambda p, msg: None) -> list[dict]:
    media.require_ffmpeg()
    os.makedirs(out_dir, exist_ok=True)
    work = os.path.join(out_dir, ".work")
    info = media.probe(src)
    log(f"Video: {info.width}x{info.height} @ {info.fps:.2f}fps, {info.duration:.1f}s")
    progress(0.02, "Analisa video")

    segments: list[Segment] | None = None
    if opts.transcribe and info.has_audio:
        log("1/4 Transkripsi suara...")
        progress(0.05, "Transkripsi suara")
        try:
            segments = transcribe(src, opts.model, opts.language, cache_dir=work, log=log)
            log(f"  {len(segments)} ayat dijumpai")
        except Exception as exc:  # keep going without speech data
            log(f"  ! transkripsi gagal ({exc}); teruskan tanpa sari kata")
            segments = None

    log("2/4 Analisa audio & babak...")
    progress(0.35, "Analisa audio & babak")
    audio = media.read_audio(src) if info.has_audio else None
    cuts = media.scene_changes(src)
    sig = highlights.audio_signals(audio if audio is not None else np.zeros(16000), 16000, info.duration, cuts)

    log("3/4 Pilih momen terbaik...")
    if opts.clips:
        chosen = [highlights.score_window(s, e, sig, target=opts.target_len) for s, e in opts.clips]
        for c in chosen:
            if segments:
                c.text = " ".join(w.text for w in words_between(segments, c.start, c.end))
                c.hook = " ".join(w.text for w in words_between(segments, c.start, c.start + 4))
    else:
        chosen = highlights.find_highlights(sig, segments, opts.count, opts.min_len, opts.max_len, opts.target_len)
    for i, c in enumerate(chosen, 1):
        log(f"  #{i} {_fmt(c.start)}–{_fmt(c.end)} ({c.duration:.0f}s) skor {c.score:.2f}")

    results = []
    for i, clip in enumerate(chosen, 1):
        base = f"short_{i:02d}"
        log(f"4/4 Render {base} ...")
        progress(0.45 + 0.5 * (i - 1) / len(chosen), f"Render klip {i}/{len(chosen)}")
        clip_cuts = [c - clip.start for c in cuts if clip.start < c < clip.end]
        plan = reframe.plan(src, clip.start, clip.duration, info.width, info.height, clip_cuts, opts.reframe, log)

        title = highlights.suggest_title(clip)
        ass = None
        words = words_between(segments, clip.start, clip.end) if segments else []
        if (opts.captions and words) or opts.hook:
            hook_text = title if opts.hook and clip.hook else ""
            ass = captions.build_ass(words if opts.captions else [], clip.start, clip.end,
                                     opts.caption_style, hook=hook_text) if (words or hook_text) else None

        out_mp4 = os.path.join(out_dir, base + ".mp4")
        render.render_clip(info, clip.start, clip.end, plan, ass, out_mp4, os.path.join(work, base),
                           opts.grade, opts.preset, opts.crf)
        shutil.rmtree(os.path.join(work, base), ignore_errors=True)
        render.thumbnail(out_mp4, os.path.join(out_dir, base + ".jpg"), at=min(1.0, clip.duration / 2))

        meta = {
            "file": base + ".mp4",
            "thumbnail": base + ".jpg",
            "start": clip.start,
            "end": clip.end,
            "duration": round(clip.duration, 2),
            "score": clip.score,
            "reasons": {k: round(v, 2) for k, v in clip.reasons.items()},
            "layout": plan.mode,
            "title": title,
            "hashtags": highlights.suggest_hashtags(clip, opts.hashtags),
            "transcript": clip.text,
        }
        meta["description"] = f"{title}\n\n" + " ".join(meta["hashtags"])
        with open(os.path.join(out_dir, base + ".txt"), "w", encoding="utf-8") as fh:
            fh.write(f"TAJUK:\n{title}\n\nCAPTION / DESKRIPSI:\n{meta['description']}\n\n"
                     f"Dari video asal: {_fmt(clip.start)} – {_fmt(clip.end)}\n")
        results.append(meta)

    with open(os.path.join(out_dir, "clips.json"), "w", encoding="utf-8") as fh:
        json.dump({"source": os.path.basename(src), "options": asdict(opts), "clips": results},
                  fh, ensure_ascii=False, indent=2)
    progress(1.0, "Siap")
    log(f"Siap! {len(results)} klip dalam {out_dir}")
    return results


def _fmt(t: float) -> str:
    m, s = divmod(int(t), 60)
    return f"{m}:{s:02d}"
