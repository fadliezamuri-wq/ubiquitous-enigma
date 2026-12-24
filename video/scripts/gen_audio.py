"""Synthesise background music and sound effects for the Lahad Datu video.

Everything is generated from code (numpy only), so there are no licensing issues.
Run: python3 scripts/gen_audio.py   (writes public/music and public/sfx)
"""

import os
import wave

import numpy as np

SR = 44100
ROOT = os.path.join(os.path.dirname(__file__), "..", "public")
rng = np.random.default_rng(7)

# Scene lengths in frames (30 fps) — keep in sync with SCENES in LahadDatu.tsx
SCENES = [200, 405, 520, 565, 490, 460, 405, 405, 330]
BOUNDS = np.cumsum([0] + SCENES) / 30.0
TOTAL = BOUNDS[-1]


def t_axis(sec):
    return np.arange(int(sec * SR)) / SR


def fft_filter(x, lo=None, hi=None):
    n = len(x)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    m = np.ones_like(f)
    if lo:
        m *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi:
        m *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, n)


def env(n, a=0.01, r=0.2, total=None):
    t = np.arange(n) / SR
    total = total or n / SR
    e = np.minimum(1, t / max(a, 1e-4))
    e *= np.clip((total - t) / max(r, 1e-4), 0, 1)
    return e


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def write(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    data = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def midi(n):
    return 440 * 2 ** ((n - 69) / 12)


# ---------------------------------------------------------------- music
def saw(freq, t):
    ph = (freq * t) % 1
    return 2 * ph - 1


def pad_chord(notes, dur):
    t = t_axis(dur)
    out = np.zeros_like(t)
    for n in notes:
        for det in (-0.08, 0.0, 0.07):
            out += saw(midi(n + det), t + rng.random())
    out = fft_filter(out, hi=900)
    e = np.minimum(1, t / 1.2) * np.clip((dur - t) / 1.2, 0, 1)
    return out * e / (len(notes) * 3)


def pluck(n, dur=1.6):
    t = t_axis(dur)
    f = midi(n)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    return s * np.exp(-t * 3.2) * env(len(t), a=0.004, r=0.1)


def drum(dur=1.0, f0=70):
    t = t_axis(dur)
    f = f0 * (1 + 1.5 * np.exp(-t * 18))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 5)


def music():
    n = int(TOTAL * SR) + SR
    L = np.zeros(n)
    R = np.zeros(n)
    # i - VI - III - VII in D minor, 4 s per chord
    prog = [[50, 57, 62, 65], [46, 53, 58, 62], [41, 53, 57, 60], [48, 55, 60, 64]]
    arps = [[62, 65, 69, 74], [58, 62, 65, 70], [57, 60, 65, 69], [55, 60, 64, 67]]
    bar = 4.0
    for i in range(int(TOTAL / bar) + 1):
        start = i * bar
        scene = np.searchsorted(BOUNDS, start, side="right") - 1
        ci = i % 4
        last = scene == 8
        chord = [41, 48, 53, 57] if last and ci in (2, 3) else prog[ci]
        p = pad_chord(chord, bar + 1.2)
        s0 = int(start * SR)
        seg = slice(s0, min(n, s0 + len(p)))
        k = seg.stop - seg.start
        L[seg] += p[:k] * 0.9
        R[seg] += p[:k] * 0.9
        # drone
        t = t_axis(bar)
        dr = np.sin(2 * np.pi * midi(chord[0] - 12) * t) * 0.25
        dseg = slice(s0, min(n, s0 + len(dr)))
        L[dseg] += dr[: dseg.stop - dseg.start]
        R[dseg] += dr[: dseg.stop - dseg.start]
        # arpeggio (lighter in calm scenes, absent in title)
        if scene not in (0,):
            step = 0.5 if scene in (4, 5) else 1.0
            for j in range(int(bar / step)):
                nn = arps[ci][j % 4] + (12 if last else 0)
                pl = pluck(nn) * (0.18 if last else 0.14)
                ps = s0 + int(j * step * SR)
                pan = 0.35 if j % 2 else -0.35
                e = min(n, ps + len(pl))
                L[ps:e] += pl[: e - ps] * (1 - pan)
                R[ps:e] += pl[: e - ps] * (1 + pan)
        # low pulse drums in the tense scenes (standoff, battles, ops)
        if scene in (3, 4, 5):
            hits = [0, 2] if scene == 3 else [0, 1, 2, 3, 3.5]
            for h in hits:
                d = drum() * (0.5 if scene == 3 else 0.7)
                ps = s0 + int(h * SR)
                e = min(n, ps + len(d))
                L[ps:e] += d[: e - ps]
                R[ps:e] += d[: e - ps]
    # simple stereo reverb-ish smear
    for d, g in ((0.11, 0.25), (0.23, 0.18), (0.37, 0.12)):
        k = int(d * SR)
        L[k:] += R[:-k] * g
        R[k:] += L[:-k] * g
    t = np.arange(n) / SR
    fade = np.minimum(1, t / 2.0) * np.clip((TOTAL + 0.5 - t) / 3.0, 0, 1)
    out = np.stack([L * fade, R * fade], 1)
    return norm(out, 0.85)[: int(TOTAL * SR)]


# ---------------------------------------------------------------- sfx
def whoosh(dur=0.7, lo=300, hi=5000):
    t = t_axis(dur)
    nz = rng.standard_normal(len(t))
    a = fft_filter(nz, lo=lo, hi=hi)
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    return norm(a * e, 0.8)


def pop(f=880, dur=0.18):
    t = t_axis(dur)
    fr = f * (1 + 0.6 * np.exp(-t * 40))
    s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 22)
    return norm(s, 0.8)


def tick():
    t = t_axis(0.04)
    return norm(np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 120), 0.6)


def alert():
    out = []
    for f in (880, 660, 880, 660):
        t = t_axis(0.16)
        out.append(np.sin(2 * np.pi * f * t) * env(len(t), 0.005, 0.03) * 0.6)
        out.append(np.zeros(int(0.03 * SR)))
    return norm(fft_filter(np.concatenate(out), hi=4000), 0.7)


def engine(dur=3.0, f0=48):
    t = t_axis(dur)
    s = sum(np.sin(2 * np.pi * f0 * k * t + rng.random() * 6) / k for k in range(1, 7))
    s *= 1 + 0.3 * np.sin(2 * np.pi * 9 * t)
    nz = fft_filter(rng.standard_normal(len(t)), lo=80, hi=600) * 0.6
    e = np.minimum(1, t / 0.6) * np.clip((dur - t) / 0.8, 0, 1)
    return norm((s + nz) * e, 0.7)


def jet(dur=2.8):
    t = t_axis(dur)
    nz = rng.standard_normal(len(t))
    lowp = fft_filter(nz, lo=200, hi=2500)
    high = fft_filter(nz, lo=2500, hi=9000)
    x = (t / dur - 0.5) * 6
    e = 1 / (1 + x**2)
    whine = np.sin(2 * np.pi * np.cumsum(1800 - 600 * np.tanh(x)) / SR) * 0.08
    return norm((lowp + 0.5 * high + whine) * e, 0.9)


def boom(dur=1.6):
    t = t_axis(dur)
    d = drum(dur, 45) * 1.0
    nz = fft_filter(rng.standard_normal(len(t)), hi=400) * np.exp(-t * 3) * 1.5
    return norm(d + nz, 0.9)


def riser_tone(f=440, dur=0.35):
    t = t_axis(dur)
    fr = f * (1 + 0.5 * t / dur)
    s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(len(t), 0.02, 0.15)
    return norm(s + 0.3 * whoosh(dur, 1000, 6000)[: len(s)], 0.7)


def radar():
    t = t_axis(1.2)
    s = np.sin(2 * np.pi * 1320 * t) * np.exp(-t * 4)
    for d, g in ((0.18, 0.4), (0.36, 0.2)):
        k = int(d * SR)
        s[k:] += s[:-k] * g
    return norm(s, 0.6)


def chime(n=74, dur=3.0):
    t = t_axis(dur)
    f = midi(n)
    s = sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * (1.2 + i)) * a
            for i, (r, a) in enumerate([(1, 1), (2.76, 0.4), (5.4, 0.2)]))
    return norm(s * env(len(t), 0.003, 0.4), 0.6)


def bell(dur=5.0):
    t = t_axis(dur)
    f = midi(50)
    s = sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) * a
            for r, d, a in [(1, 0.6, 1), (2.0, 0.9, 0.5), (2.4, 1.3, 0.35), (3.0, 1.8, 0.2), (4.2, 2.5, 0.1)])
    return norm(s * env(len(t), 0.005, 0.8), 0.7)


def impact(dur=1.2):
    return norm(drum(dur, 60) + 0.4 * whoosh(dur, 60, 800)[: int(dur * SR)], 0.8)


SFX = {
    "whoosh": lambda: whoosh(0.7),
    "whoosh-soft": lambda: whoosh(1.1, 200, 2500) * 0.7,
    "pop": lambda: pop(880),
    "pop-low": lambda: pop(520),
    "tick": tick,
    "alert": alert,
    "engine": lambda: engine(4.0),
    "boat": lambda: engine(4.5, 38),
    "jet": jet,
    "boom": boom,
    "rise": lambda: riser_tone(440),
    "radar": radar,
    "chime": lambda: chime(74),
    "bell": bell,
    "impact": impact,
}

if __name__ == "__main__":
    write(os.path.join(ROOT, "music", "latar.wav"), music())
    for name, fn in SFX.items():
        write(os.path.join(ROOT, "sfx", f"{name}.wav"), fn())
    print("done", TOTAL)


def to_mp3():
    import subprocess

    for folder in ("music", "sfx"):
        d = os.path.join(ROOT, folder)
        for f in os.listdir(d):
            if f.endswith(".wav"):
                src = os.path.join(d, f)
                subprocess.run(
                    ["ffmpeg", "-v", "error", "-y", "-i", src, "-b:a", "192k", src[:-4] + ".mp3"],
                    check=True,
                )
                os.remove(src)


if __name__ == "__main__":
    to_mp3()
