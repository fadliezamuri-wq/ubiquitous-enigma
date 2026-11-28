"""Final render: 1080x1920, graded, captioned, loudness-matched for Shorts/TikTok."""

from __future__ import annotations

import json
import os
import re
import subprocess

from .media import FFmpegError, VideoInfo, run
from .reframe import CropPlan, sendcmd_script

OUT_W, OUT_H = 1080, 1920
TARGET_LUFS = -14.0   # what YouTube and TikTok normalise to


def video_filter(plan: CropPlan, grade: bool, has_subs: bool) -> str:
    if plan.mode == "track":
        x0 = plan.keyframes[0][1] if plan.keyframes else 0
        chain = (f"sendcmd=f=crop.cmd,crop={plan.crop_w}:{plan.crop_h}:{x0}:0,"
                 f"scale={OUT_W}:{OUT_H}:flags=lanczos,setsar=1")
    elif plan.mode == "fill":
        chain = (f"scale={OUT_W}:{OUT_H}:force_original_aspect_ratio=increase:flags=lanczos,"
                 f"crop={OUT_W}:{OUT_H},setsar=1")
    else:  # blur: full frame on a blurred, darkened copy of itself
        chain = (f"split[a][b];[a]scale={OUT_W}:{OUT_H}:force_original_aspect_ratio=increase,"
                 f"crop={OUT_W}:{OUT_H},boxblur=24:3,eq=brightness=-0.10:saturation=1.2[bg];"
                 f"[b]scale={OUT_W}:-2:flags=lanczos[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2-120,setsar=1")
    if grade:
        # gentle "punch": a touch of contrast and colour, plus light sharpening for phone screens
        chain += ",eq=contrast=1.06:saturation=1.14:gamma=0.98,unsharp=5:5:0.35:5:5:0"
    if has_subs:
        chain += ",ass=subs.ass"
    return chain + ",format=yuv420p"


def measure_loudness(src: str, start: float, dur: float) -> dict | None:
    out = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-ss", f"{start:.3f}", "-t", f"{dur:.3f}", "-i", src, "-vn",
         "-af", f"loudnorm=I={TARGET_LUFS}:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", out.stderr, re.S)
    if not m:
        return None
    data = json.loads(m.group(0))
    try:
        if float(data["input_i"]) < -70:  # silence: nothing to normalise
            return None
    except ValueError:
        return None
    return data


def audio_filter(stats: dict | None, dur: float) -> str:
    norm = f"loudnorm=I={TARGET_LUFS}:TP=-1.5:LRA=11"
    if stats:
        norm += (f":measured_I={stats['input_i']}:measured_TP={stats['input_tp']}"
                 f":measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}"
                 f":offset={stats['target_offset']}:linear=true")
    fade_out = max(0.0, dur - 0.15)
    return (f"highpass=f=70,{norm},aresample=48000,"
            f"afade=t=in:st=0:d=0.03,afade=t=out:st={fade_out:.3f}:d=0.15")


def render_clip(info: VideoInfo, start: float, end: float, plan: CropPlan, ass_text: str | None,
                out_path: str, workdir: str, grade: bool = True, preset: str = "medium", crf: int = 18) -> None:
    os.makedirs(workdir, exist_ok=True)
    dur = end - start
    if plan.mode == "track":
        with open(os.path.join(workdir, "crop.cmd"), "w") as fh:
            fh.write(sendcmd_script(plan.keyframes or [(0.0, 0)]))
    if ass_text:
        with open(os.path.join(workdir, "subs.ass"), "w", encoding="utf-8") as fh:
            fh.write(ass_text)

    cmd = ["ffmpeg", "-y", "-hide_banner", "-ss", f"{start:.3f}", "-t", f"{dur:.3f}",
           "-i", os.path.abspath(info.path),
           "-filter_complex", f"[0:v]{video_filter(plan, grade, bool(ass_text))}[v]", "-map", "[v]"]
    if info.fps > 60:
        cmd += ["-r", "60"]
    if info.has_audio:
        stats = measure_loudness(info.path, start, dur)
        cmd += ["-map", "0:a:0", "-af", audio_filter(stats, dur),
                "-c:a", "aac", "-b:a", "192k", "-ar", "48000"]
    cmd += ["-c:v", "libx264", "-preset", preset, "-crf", str(crf), "-profile:v", "high",
            "-maxrate", "16M", "-bufsize", "32M", "-g", str(int(round(min(info.fps, 60)))) ,
            "-movflags", "+faststart", os.path.abspath(out_path)]
    prev = os.getcwd()
    try:
        os.chdir(workdir)  # keeps filter file paths free of escaping trouble
        run(cmd)
    finally:
        os.chdir(prev)


def thumbnail(video: str, out_jpg: str, at: float = 1.0) -> None:
    try:
        run(["ffmpeg", "-y", "-v", "error", "-ss", f"{at:.2f}", "-i", video, "-frames:v", "1", "-q:v", "2", out_jpg])
    except FFmpegError:
        pass
