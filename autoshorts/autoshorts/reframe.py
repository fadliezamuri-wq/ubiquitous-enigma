"""Turn a landscape shot into a 9:16 frame like a camera operator would.

A virtual camera follows the speaker's face, but it holds still while the subject
stays inside a dead zone, eases into moves instead of jittering, and jumps
instantly on a hard cut instead of panning across it.
"""

from __future__ import annotations

import subprocess
from dataclasses import dataclass

import numpy as np

ANALYSIS_FPS = 5
ANALYSIS_W = 480


@dataclass
class CropPlan:
    mode: str                     # "track", "blur" or "fill"
    crop_w: int = 0
    crop_h: int = 0
    keyframes: list[tuple[float, int]] | None = None   # (time in clip, crop x)
    face_ratio: float = 0.0


def _frames(path: str, start: float, dur: float, src_w: int, src_h: int):
    h = int(round(ANALYSIS_W * src_h / src_w / 2) * 2)
    proc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-ss", f"{start:.3f}", "-t", f"{dur:.3f}", "-i", path, "-an",
         "-vf", f"fps={ANALYSIS_FPS},scale={ANALYSIS_W}:{h}", "-pix_fmt", "gray", "-f", "rawvideo", "-"],
        stdout=subprocess.PIPE,
    )
    size = ANALYSIS_W * h
    i = 0
    while True:
        buf = proc.stdout.read(size)
        if len(buf) < size:
            break
        yield i / ANALYSIS_FPS, np.frombuffer(buf, np.uint8).reshape(h, ANALYSIS_W)
        i += 1
    proc.wait()


def _detector():
    import cv2
    return cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")


def face_track(path: str, start: float, dur: float, src_w: int, src_h: int) -> tuple[np.ndarray, np.ndarray]:
    """Return (times, face-centre x in source pixels or NaN)."""
    import cv2

    det = _detector()
    scale = src_w / ANALYSIS_W
    times, xs = [], []
    prev = None
    for t, gray in _frames(path, start, dur, src_w, src_h):
        faces = det.detectMultiScale(cv2.equalizeHist(gray), scaleFactor=1.1, minNeighbors=6,
                                     minSize=(gray.shape[0] // 12,) * 2)
        x = np.nan
        if len(faces):
            # Prefer big faces, and the one nearest where we were looking (the active speaker rarely teleports).
            def rank(f):
                cx = f[0] + f[2] / 2
                stick = 0 if prev is None else abs(cx - prev) / ANALYSIS_W
                return f[2] * f[3] * (1.0 - 0.6 * stick)
            fx, fy, fw, fh = max(faces, key=rank)
            prev = fx + fw / 2
            x = prev * scale
        times.append(t)
        xs.append(x)
    return np.array(times), np.array(xs, dtype=float)


def smooth_path(times: np.ndarray, xs: np.ndarray, crop_w: int, src_w: int, cuts: list[float],
                out_fps: float = 15.0, dead_zone: float = 0.07, ease: float = 0.12,
                max_speed: float = 0.6) -> list[tuple[float, int]]:
    """Convert noisy face positions into a calm camera move (crop-x keyframes)."""
    if len(times) == 0:
        return [(0.0, (src_w - crop_w) // 2)]
    valid = ~np.isnan(xs)
    if not valid.any():
        xs = np.full_like(xs, src_w / 2)
    else:
        xs = np.interp(times, times[valid], xs[valid])
    # median filter kills one-frame false detections
    k = 2
    xs = np.array([np.median(xs[max(0, i - k): i + k + 1]) for i in range(len(xs))])

    t_out = np.arange(0, times[-1] + 1 / out_fps, 1 / out_fps)
    target = np.interp(t_out, times, xs)
    lo, hi = crop_w / 2, src_w - crop_w / 2
    target = np.clip(target, lo, hi)

    cuts = sorted(cuts)
    pos = target[0]
    dz = dead_zone * src_w
    vmax = max_speed * crop_w / out_fps
    keys: list[tuple[float, int]] = []
    ci = 0
    for t, goal in zip(t_out, target):
        while ci < len(cuts) and cuts[ci] <= t:
            pos = goal  # hard cut: re-frame instantly, never pan across it
            ci += 1
        diff = goal - pos
        if abs(diff) > dz:
            step = float(np.clip((abs(diff) - dz * 0.5) * ease, 0, vmax))
            pos += np.sign(diff) * step
        x = int(round(np.clip(pos, lo, hi) - crop_w / 2))
        keys.append((round(float(t), 3), x - x % 2))
    return keys


def plan(path: str, start: float, dur: float, src_w: int, src_h: int, cuts_in_clip: list[float],
         mode: str = "auto", log=print) -> CropPlan:
    target_ar = 9 / 16
    if src_w / src_h <= target_ar * 1.15 or mode == "fill":
        return CropPlan("fill")
    crop_h = src_h - src_h % 2
    crop_w = int(round(crop_h * target_ar / 2) * 2)
    if mode == "blur":
        return CropPlan("blur")
    if mode == "center":
        return CropPlan("track", crop_w, crop_h, [(0.0, (src_w - crop_w) // 2)])

    times, xs = face_track(path, start, dur, src_w, src_h)
    ratio = float((~np.isnan(xs)).mean()) if len(xs) else 0.0
    if mode == "auto" and ratio < 0.35:
        log(f"    muka dikesan {ratio:.0%} masa → guna layout blur (sesuai untuk skrin/landskap)")
        return CropPlan("blur", face_ratio=ratio)
    log(f"    muka dikesan {ratio:.0%} masa → kamera ikut muka")
    keys = smooth_path(times, xs, crop_w, src_w, cuts_in_clip)
    return CropPlan("track", crop_w, crop_h, keys, ratio)


def sendcmd_script(keys: list[tuple[float, int]]) -> str:
    lines, last = [], None
    for t, x in keys:
        if x != last:
            lines.append(f"{t:.3f} crop x {x};")
            last = x
    return "\n".join(lines) + "\n"
