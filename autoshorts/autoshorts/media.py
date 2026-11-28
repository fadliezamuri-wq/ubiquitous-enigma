"""Low-level helpers around ffmpeg/ffprobe."""

from __future__ import annotations

import json
import re
import shutil
import subprocess
from dataclasses import dataclass

import numpy as np


class FFmpegError(RuntimeError):
    pass


def require_ffmpeg() -> None:
    for tool in ("ffmpeg", "ffprobe"):
        if shutil.which(tool) is None:
            raise FFmpegError(f"'{tool}' tak dijumpai. Install ffmpeg dulu (https://ffmpeg.org).")


@dataclass
class VideoInfo:
    path: str
    duration: float
    width: int
    height: int
    fps: float
    has_audio: bool

    @property
    def is_vertical(self) -> bool:
        return self.height > self.width


def probe(path: str) -> VideoInfo:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", path],
        capture_output=True, text=True,
    )
    if out.returncode != 0:
        raise FFmpegError(f"ffprobe gagal baca '{path}': {out.stderr.strip()}")
    data = json.loads(out.stdout)
    video = next((s for s in data["streams"] if s["codec_type"] == "video"), None)
    if video is None:
        raise FFmpegError(f"'{path}' tiada trek video.")
    has_audio = any(s["codec_type"] == "audio" for s in data["streams"])
    num, _, den = video.get("avg_frame_rate", "30/1").partition("/")
    fps = float(num) / float(den or 1) if float(den or 1) else 30.0
    if not 1 <= fps <= 240:
        fps = 30.0
    width, height = int(video["width"]), int(video["height"])
    rotation = _rotation(video)
    if rotation in (90, 270):
        width, height = height, width
    duration = float(data["format"].get("duration") or video.get("duration") or 0)
    return VideoInfo(path, duration, width, height, fps, has_audio)


def _rotation(stream: dict) -> int:
    for side in stream.get("side_data_list", []) or []:
        if "rotation" in side:
            return abs(int(side["rotation"])) % 360
    tag = (stream.get("tags") or {}).get("rotate")
    return abs(int(tag)) % 360 if tag else 0


def read_audio(path: str, sr: int = 16000) -> np.ndarray:
    """Decode the audio track to mono float32 at `sr` Hz."""
    out = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"],
        capture_output=True,
    )
    if out.returncode != 0:
        raise FFmpegError(out.stderr.decode(errors="ignore"))
    return np.frombuffer(out.stdout, dtype=np.int16).astype(np.float32) / 32768.0


def scene_changes(path: str, threshold: float = 10.0) -> list[float]:
    """Timestamps (s) of hard cuts, detected on a downscaled copy for speed."""
    out = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-an",
         "-vf", f"fps=10,scale=160:-2,scdet=threshold={threshold}", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    return [float(m) for m in re.findall(r"lavfi\.scd\.time:\s*([\d.]+)", out.stderr)]


def run(cmd: list[str]) -> None:
    out = subprocess.run(cmd, capture_output=True, text=True)
    if out.returncode != 0:
        tail = "\n".join(out.stderr.strip().splitlines()[-15:])
        raise FFmpegError(f"ffmpeg gagal:\n{tail}")
