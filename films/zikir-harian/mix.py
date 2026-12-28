"""Bacaan asal (out/asal.wav) + bunyi laut, hujan, camar yang ikut cerita. Output: out/mix.wav"""
import json, os, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.environ['LIB']); H = os.path.dirname(os.path.abspath(__file__))
from core.audio.sfx import SR, bp, limit
D = json.load(open(H + '/data.json')); DUR = D['dur']; N = int(DUR * SR); rng = np.random.default_rng(3); tt = np.arange(N) / SR; rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-12))
x, sr = sf.read(H + '/out/asal.wav'); assert sr == SR; a, b = D['potong']; x = x[int(a * SR):int(b * SR)]; x = x * .13 / rms(x); f = int(.02 * SR); x[:f] *= np.linspace(0, 1, f); x[-6 * f:] *= np.linspace(1, 0, 6 * f)
m = np.zeros((N, 2)); i = int(D['mula'] * SR); m[i:i + len(x)] += x[:, None]
def bunyi(lo, hi): z = np.stack([bp(rng.standard_normal(N), lo, hi) for _ in (0, 1)], 1); return z / rms(z)
K = lambda p: np.interp(tt, *zip(*p))[:, None]
ribut = K([(0, .45), (4, .6), (9, 1), (14, 1.1), (18.6, 1.3), (19.2, .5), (21, .5), (24, .3), (41, .2)]); ombak = (.6 + .4 * np.sin(tt * 1.5) * np.sin(tt * .37 + 1))[:, None]
m += bunyi(90, 700) * ribut * ombak * .026 + bunyi(1200, 5000) * ribut * ombak * .008 + bunyi(3500, 9000) * K([(0, 0), (5, 0), (8, 1), (18, 1), (20, 0), (41, 0)]) * .007 + bunyi(400, 2600) * K([(0, .4), (22, .4), (35, .8), (35.8, 1.4), (41, 1.2)]) * (.55 + .45 * np.sin(tt * 1.25))[:, None] * .012
for t0 in (1.2, 25.5, 28.0, 31.0, 35.9, 37.2, 38.9): # camar
    for j in range(3):
        n = int(.24 * SR); q = np.arange(n) / SR; s = np.sin(2 * np.pi * np.cumsum(1500 - 500 * q / .24 + 260 * np.sin(np.pi * q / .24)) / SR); s = (s + .4 * np.sign(s) * s ** 2) * np.sin(np.pi * q / .24) ** 1.5 * .011 * (1 - .25 * j); k = int((t0 + j * .32) * SR); m[k:k + n] += s[:, None] * [.8, .5]
m = np.stack([limit(m[:, i] * 1.5, .9) for i in (0, 1)], 1) * (np.clip(tt / .4, 0, 1) * np.clip((DUR - tt) / 1.5, 0, 1))[:, None]; sf.write(H + '/out/mix.wav', m.astype(np.float32), SR)
