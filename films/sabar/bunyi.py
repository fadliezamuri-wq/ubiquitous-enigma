"""Bunyi pembukaan dan penutup (rebana + kerja tangan). Bahagian ceramah: audio asal sahaja."""
import os, sys, subprocess, json, numpy as np, soundfile as sf
sys.path.insert(0, os.environ['LIB']); H = os.path.dirname(os.path.abspath(__file__))
from core.audio.sfx import SR, bp, lp, hp, add, whoosh
D = json.load(open(H + '/data.json')); T0, TE, N = D['T0'], D['T0'] + D['talk'], int(D['dur'] * SR); rng = np.random.default_rng(3); o = np.zeros((N, 2)); nz = lambda d: rng.standard_normal(int(d * SR))
def rebana(v=1, tak=False):
    d = .8; u = np.arange(int(d * SR)) / SR
    if tak: return (bp(nz(d), 900, 5200) * np.exp(-u / .022) * .5 + np.sin(2 * np.pi * 410 * u) * np.exp(-u / .05) * .35) * v * .5
    return (np.sin(2 * np.pi * (88 * u + 3.2 * (1 - np.exp(-u / .03)))) * np.exp(-u / .2) + .4 * np.sin(2 * np.pi * 152 * u) * np.exp(-u / .11) + lp(nz(d), 900) * np.exp(-u / .012) * .5) * v * .55
def bel(f, v=1, d=2.4): u = np.arange(int(d * SR)) / SR; return sum(a * np.sin(2 * np.pi * f * m * u) * np.exp(-u / t) for m, a, t in [(1, 1, .8), (2.76, .35, .4), (5.4, .18, .18)]) * v * .12
for k in range(18):                                    # corak dum . tak dum . tak
    t = .35 + k * .3667
    if k % 6 in (0, 3, 4): add(o, rebana(.55 + .025 * k), t, 1, -.08)
    if k % 6 in (2, 5) or k > 11: add(o, rebana(.55, True), t, 1, .2)
for i in range(22):                                    # qalam di atas kertas
    d = .055; add(o, bp(nz(d), 2200, 7500) * np.hanning(int(d * SR)) * (.05 + .05 * rng.random()), .95 + i * .062, 1, -.6)
for i in range(26): add(o, bel(1500 + 1500 * rng.random(), .22, .5), 1.6 + 1.5 * rng.random(), 1, -.35)      # kaca
for i in range(70):                                    # jubin
    d = .03; u = np.arange(int(d * SR)) / SR; add(o, (bp(nz(d), 1800, 6000) + 1.2 * np.sin(2 * np.pi * (1700 + 900 * rng.random()) * u)) * np.exp(-u / .005) * .09, 2.2 + 1.4 * rng.random() ** .8, 1, rng.random() * .4 - .2)
for i in range(4): add(o, lp(whoosh(.4, 1), 3500) * .13, 2.7 + i * .17, 1, .35)                              # kertas
for i in range(20): d = .05; add(o, bp(nz(d), 700, 2600) * np.exp(-np.arange(int(d * SR)) / SR / .012) * .22, 3.25 + i * .073, 1, .6 if i % 2 else .3)   # tenun
add(o, whoosh(1.2, .16), 4.8); [add(o, bel(f, .75), 4.95 + i * .2, 1, -.6 + .3 * i) for i, f in enumerate([523, 587, 698, 784, 1047])]
add(o, rebana(1), 6.1); add(o, whoosh(.8, .13), 7.2)
add(o, whoosh(.8, .12), TE); [add(o, bel(f, .7), TE + .75 + i * .16, 1, -.4 + .2 * i) for i, f in enumerate([523, 698, 784, 1047])]
for t, tk in [(TE + .8, 0), (TE + 1.17, 1), (TE + 1.53, 0), (TE + 2.27, 0)]: add(o, rebana(.8, bool(tk)), t)
o[int((T0 - .05) * SR):int(T0 * SR)] *= np.linspace(1, 0, int(T0 * SR) - int((T0 - .05) * SR))[:, None]; o[int(T0 * SR):int(TE * SR)] = 0
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', H + '/out/sumber.mp4', '-t', str(D['talk']), '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
v = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float).copy(); n = int(.03 * SR); v[:n // 4] *= np.linspace(0, 1, n // 4)[:, None]; v[-n:] *= np.linspace(1, 0, n)[:, None]
r = lambda x: np.sqrt(np.mean(x ** 2)); a = o[:int(T0 * SR)]; o *= r(v) / r(a) * .85; pk = np.abs(o).max(); lim = max(.95, np.abs(v).max()); o = np.tanh(o / lim) * lim
i = int(T0 * SR); o[i:i + len(v)] += v[:N - i]; o /= max(1, np.abs(o).max() / .97); o[-int(.6 * SR):] *= np.linspace(1, 0, int(.6 * SR))[:, None]; sf.write(H + '/out/mix.wav', o.astype(np.float32), SR); print('audio ok', len(v) / SR, 's ceramah; puncak pembukaan', round(pk, 2))
