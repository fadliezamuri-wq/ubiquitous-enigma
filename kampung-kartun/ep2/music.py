"""Jana muzik latar ceria (asli, bebas hak cipta) untuk Episod 2.
Guna: python3 music.py <saat> <output.wav>
Petikan gaya ukulele (Karplus-Strong) + bass + shaker, pentatonik major, 112 BPM.
"""
import sys, wave
import numpy as np

SR = 44100
BPM = 112
BEAT = 60 / BPM

def pluck(freq, dur, decay=0.996, bright=0.5):
    n = int(SR * dur)
    p = max(2, int(SR / freq))
    rng = np.random.default_rng(int(freq * 10))
    buf = rng.uniform(-1, 1, p) * bright + np.sin(np.linspace(0, 2 * np.pi, p)) * (1 - bright)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = decay * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out * np.exp(-np.linspace(0, 3, n))

def bass(freq, dur):
    t = np.arange(int(SR * dur)) / SR
    return (np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(4 * np.pi * freq * t)) * np.exp(-t * 4)

def shaker(dur):
    n = int(SR * dur)
    rng = np.random.default_rng(n)
    x = rng.uniform(-1, 1, n)
    x = np.diff(x, prepend=0)  # high-pass
    return x * np.exp(-np.linspace(0, 12, n))

def note(semi):  # semitones from C4
    return 261.63 * 2 ** (semi / 12)

# C - Am - F - G progression, pentatonic melody
CHORDS = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]]
ROOTS = [-12, -15, -19, -17]
MEL = [
    [12, None, 9, 7, 9, None, 7, 4], [9, None, 7, 4, 2, None, 4, None],
    [5, None, 9, 12, 14, None, 12, 9], [7, None, 9, 11, 14, None, None, None],
    [16, None, 14, 12, 14, None, 12, 9], [12, None, 9, 7, 9, None, None, None],
    [5, 9, 12, None, 14, 12, 9, None], [7, None, 11, 14, 12, None, None, None],
]

def render(seconds):
    total = int(SR * (seconds + 2))
    mix = np.zeros(total)
    eighth = BEAT / 2
    bar = 0
    t = 0.0
    cache = {}
    def get(key, fn):
        if key not in cache:
            cache[key] = fn()
        return cache[key]
    while t < seconds:
        ci = bar % 4
        mel = MEL[bar % 8]
        for s in range(8):
            st = t + s * eighth
            i0 = int(st * SR)
            # strum on 1, 2.5, 3, 4 (eighth slots 0,3,4,6)
            if s in (0, 3, 4, 6):
                for k, semi in enumerate(CHORDS[ci]):
                    w = get(('c', semi), lambda semi=semi: pluck(note(semi), BEAT * 1.6, 0.994, 0.6)) * 0.16
                    j = i0 + k * 220
                    mix[j:j + len(w)] += w[: max(0, total - j)]
            if mel[s] is not None:
                w = get(('m', mel[s]), lambda m=mel[s]: pluck(note(m), BEAT * 1.4, 0.997, 0.35)) * 0.22
                mix[i0:i0 + len(w)] += w[: max(0, total - i0)]
            if s in (0, 4):
                w = get(('b', ROOTS[ci]), lambda r=ROOTS[ci]: bass(note(r), BEAT * 1.8)) * 0.28
                mix[i0:i0 + len(w)] += w[: max(0, total - i0)]
            w = get(('s', s % 2), lambda a=s % 2: shaker(0.09) * (0.05 if a else 0.08))
            mix[i0:i0 + len(w)] += w[: max(0, total - i0)]
        t += 8 * eighth
        bar += 1
    mix = mix[: int(SR * seconds)]
    fade = int(SR * 1.5)
    mix[-fade:] *= np.linspace(1, 0, fade)
    mix /= np.max(np.abs(mix)) + 1e-9
    return (mix * 0.8 * 32767).astype(np.int16)

if __name__ == '__main__':
    secs = float(sys.argv[1]); out = sys.argv[2]
    data = render(secs)
    with wave.open(out, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(data.tobytes())
    print('ok', out, secs)
