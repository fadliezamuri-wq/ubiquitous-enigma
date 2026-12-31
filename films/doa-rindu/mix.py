"""Malam tenang: cengkerik jauh, riak air, angin, piano perlahan dan cello lembut. Tiada suara. Output: out/mix.wav"""
import json, os, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.environ['LIB']); H = os.path.dirname(os.path.abspath(__file__))
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, add, limit
D = json.load(open(H + '/data.json')); DUR = D['dur']; N = int(DUR * SR); tt = np.arange(N) / SR; rng = np.random.default_rng(21); rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-12))
fx = np.zeros((N, 2))
# cengkerik: beberapa ekor, setiap seekor ada nada dan rentak sendiri
for f, per, n, pan, v in [(4150, 1.25, 3, -.7, .010), (4480, 1.62, 4, .6, .008), (3900, 2.1, 3, .2, .005), (4800, 1.05, 2, -.25, .004)]:
    p = np.zeros(int(.034 * SR)); u = np.arange(len(p)) / SR; p = np.sin(2 * np.pi * f * u) * np.sin(np.pi * u / .034) ** 2; t = rng.random() * per
    while t < DUR - 1:
        for i in range(n): add(fx, p, t + i * .052, v * (.7 + .5 * rng.random()), pan)
        t += per * (.92 + .2 * rng.random())
sl = lambda lo, hi: np.interp(tt, np.arange(0, DUR + 2, 1.0), np.convolve(rng.random(int(DUR) + 4), [.25, .5, .25], 'same')[:int(DUR) + 2]) * (hi - lo) + lo
air = np.stack([bp(rng.standard_normal(N), 260, 900) for _ in (0, 1)], 1); air /= rms(air); fx += air * (sl(0, 1) ** 2 * .012)[:, None]
angin = np.stack([lp(rng.standard_normal(N), 380) for _ in (0, 1)], 1); angin /= rms(angin); fx += angin * (sl(.2, 1) * .008)[:, None]
ev = []; P = lambda t, i, p, d, v, pan=0, g=.5: ev.append((t, i, p, d, v, pan, g))
Dm, Bb, F, C, Gm, Am = [38, 50, 57, 62, 65], [46, 53, 58, 62, 65], [41, 53, 57, 60, 65], [48, 55, 60, 64, 67], [43, 50, 58, 62, 67], [45, 52, 57, 60, 64]
prog = [(0, Dm), (4.8, Bb), (7.8, F), (10.8, Gm), (13.6, Dm), (16.6, Bb), (19.2, C), (21.8, F), (25.1, Gm), (29, Bb), (31.6, C), (34.2, Dm), (36.9, Bb), (40.4, F), (43.4, F)]
for k, (t, c) in enumerate(prog):
    nx = prog[k + 1][0] if k + 1 < len(prog) else 47; st = (nx - t) / 6; akhir = k == len(prog) - 1; v = .27 + .06 * (16 < t < 40)
    for i, j in enumerate([0, 2, 3, 4, 3, 2] if not akhir else [0, 1, 2, 3, 4]): P(t + (i * .16 if akhir else i * st) + .015 * rng.random(), 'piano', c[j], 4 if i == 0 or akhir else 1.9, v * (1.05 if i == 0 else .74 + .14 * rng.random()), -.12 + .05 * i, .55)
    if t >= 10: P(t, 'cellos', c[1], nx - t + .3, .26, -.2, .2); 
    if t >= 21: P(t, 'cellos', c[2], nx - t + .3, .24, .2, .16)
for t, p, d in [(2.4, 74, 2.2), (6.2, 77, 1.4), (7.8, 76, 2), (9.2, 72, 1.6), (12.2, 74, 1.4), (13.6, 77, 2.2), (17.9, 79, 1.2), (19.2, 76, 2.2), (22.9, 81, 1.4), (24.2, 79, 1.2), (25.1, 77, 2.4), (27.4, 74, 1.4), (30.3, 77, 1.2), (31.6, 79, 2.2), (34.9, 81, 1.4), (36.9, 82, 1.4), (38.4, 81, 1.8), (40.9, 77, 2), (42.4, 79, 1), (43.4, 81, 3)]: P(t, 'piano', p, d, .3, .16, .52)
S.seed(5); mu = S.room(S.render(ev, dur=DUR + 4, master=False)[:N], size=.9, mix=.36)[:N]; mu *= .085 / rms(mu); mix = mu + fx * 1.5
mix = np.stack([limit(mix[:, i] * 1.4, .9) for i in (0, 1)], 1); mix *= (np.clip(tt / .8, 0, 1) * np.clip((DUR - tt) / 2.2, 0, 1))[:, None]; sf.write(H + '/out/mix.wav', mix.astype(np.float32), SR); print('ok', rms(mu), rms(fx * 1.5))
