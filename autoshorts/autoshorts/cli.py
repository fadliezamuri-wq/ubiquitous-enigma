"""Command line: python -m autoshorts video.mp4"""

from __future__ import annotations

import argparse
import os
import sys

from .pipeline import Options, process


def _clip_range(text: str) -> tuple[float, float]:
    def secs(part: str) -> float:
        total = 0.0
        for piece in part.split(":"):
            total = total * 60 + float(piece)
        return total
    a, _, b = text.partition("-")
    return secs(a), secs(b)


def main(argv: list[str] | None = None) -> None:
    p = argparse.ArgumentParser(
        prog="autoshorts",
        description="Potong video panjang jadi Shorts/TikTok 9:16 secara automatik.",
    )
    p.add_argument("video", nargs="?", help="fail video panjang (mp4/mov/mkv...)")
    p.add_argument("-o", "--out", help="folder output (default: <nama-video>_shorts)")
    p.add_argument("-n", "--count", type=int, default=3, help="berapa klip (default 3)")
    p.add_argument("--min", dest="min_len", type=float, default=20, help="panjang minimum saat (default 20)")
    p.add_argument("--max", dest="max_len", type=float, default=59, help="panjang maksimum saat (default 59)")
    p.add_argument("--target", dest="target_len", type=float, default=35, help="panjang ideal saat (default 35)")
    p.add_argument("--lang", dest="language", help="bahasa: ms, en, id... (default auto)")
    p.add_argument("--model", default="small", help="model Whisper: tiny/base/small/medium/large-v3")
    p.add_argument("--style", dest="caption_style", default="bold", choices=["bold", "clean", "neon"])
    p.add_argument("--reframe", default="auto", choices=["auto", "track", "center", "blur", "fill"],
                   help="auto=ikut muka jika ada, blur=video penuh atas latar kabur")
    p.add_argument("--clip", action="append", type=_clip_range, metavar="MULA-TAMAT",
                   help="pilih sendiri, cth: --clip 1:05-1:40 (boleh ulang)")
    p.add_argument("--tag", action="append", default=[], help="hashtag tambahan (boleh ulang)")
    p.add_argument("--no-captions", action="store_true", help="tanpa sari kata")
    p.add_argument("--no-hook", action="store_true", help="tanpa tajuk hook di 3 saat pertama")
    p.add_argument("--no-transcribe", action="store_true", help="langkau Whisper (guna audio sahaja)")
    p.add_argument("--no-grade", action="store_true", help="tanpa color grading")
    p.add_argument("--fast", action="store_true", help="render laju (kualiti sikit rendah)")
    p.add_argument("--web", action="store_true", help="buka antara muka web di http://localhost:5000")
    a = p.parse_args(argv)

    if a.web or not a.video:
        if not a.video and not a.web:
            p.print_help()
            print("\nAtau jalankan: python -m autoshorts --web")
            sys.exit(1)
        from .web import serve
        serve()
        return

    opts = Options(
        count=a.count, min_len=a.min_len, max_len=a.max_len, target_len=a.target_len,
        language=a.language, model=a.model, transcribe=not a.no_transcribe,
        captions=not a.no_captions, caption_style=a.caption_style, hook=not a.no_hook,
        reframe=a.reframe, grade=not a.no_grade, preset="veryfast" if a.fast else "medium",
        crf=21 if a.fast else 18, hashtags=a.tag, clips=a.clip,
    )
    out = a.out or os.path.splitext(a.video)[0] + "_shorts"
    process(a.video, out, opts)


if __name__ == "__main__":
    main()
