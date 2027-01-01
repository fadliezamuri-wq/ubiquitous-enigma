"""Suara asal (diasingkan daripada muzik lama) + piano dan cello baharu + aliran air. Perlu out/vokal.wav. Output: out/mix.wav"""
import json, os, sys, numpy as np, soundfile as sf, soxr
sys.path.insert(0, os.environ['LIB']); H = os.path.dirname(os.path.abspath(__file__))
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, compress, limit
D = json.load(open(H + '/data.json')); DUR = D['dur']; N = int(DUR * SR); tt = np.arange(N) / SR; rng = np.random.default_rng(12); rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-12))
v, sr = sf.read(H + '/out/vokal.wav'); v = soxr.resample(v.mean(1), sr, SR); v = hp(v, 75)[:int(66.35 * SR)]; v[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR)); v = np.pad(v, (0, N - len(v)))
v = compress(v, thr=.25, ratio=2, att=.006, rel=.15); v *= .13 / rms(v[np.abs(v) > .02]); vo = S.room(np.stack([v, v], 1), size=.4, mix=.07)[:N]
e = np.sqrt(np.maximum(lp(v ** 2, 2.5), 0)); duck = 1 - .45 * np.clip(e / .07, 0, 1)
lvl = lambda p: np.interp(tt, *zip(*p))
r = np.stack([bp(rng.standard_normal(N), 300, 1500) + .25 * bp(rng.standard_normal(N), 1500, 5000) for _ in (0, 1)], 1); r /= rms(r); riak = .7 + .3 * np.sin(2 * np.pi * tt * .37) * np.sin(2 * np.pi * tt * .13 + 1)
air = r * (riak * lvl([(0, .3), (4, .4), (6, 1), (15.5, .8), (17, .15), (26.5, .15), (28, .8), (35.5, .8), (37, .3), (43, .3), (44.5, 1), (51.8, .8), (53, 0), (62, 0), (63.5, 1), (DUR, .6)]) * .007)[:, None]
ev = []; P = lambda t, i, p, d, vel, pan=0, g=.5: ev.append((t, i, p, d, vel, pan, g))
D_, Bm, G, A, Em, Fsm = [38, 50, 57, 62, 66], [47, 54, 59, 62, 66], [43, 50, 59, 62, 67], [45, 52, 57, 61, 64], [40, 52, 59, 64, 67], [42, 49, 57, 61, 66]
prog = [(0, Bm), (4.4, G), (8.4, D_), (12.2, A), (16.3, Bm), (20.2, Em), (23.6, Fsm), (26.7, G), (30.9, D_), (33.8, A), (36.3, Bm), (40.0, G), (43.5, D_), (46.0, A), (48.2, G), (50.6, A), (52.7, Bm), (56.0, Em), (59.4, Fsm), (62.4, G), (64.9, A), (67.0, D_)]
for k, (t, c) in enumerate(prog):
    akhir = k == len(prog) - 1; nx = 70.5 if akhir else prog[k + 1][0]; sepi = 52.6 < t < 62; m = 4 if sepi else 8; st = (nx - t) / m
    for i, j in enumerate([0, 1, 2, 3, 4] if akhir else [0, 2, 3, 4] if sepi else [0, 1, 2, 3, 4, 3, 2, 3]): P(t + (i * .16 if akhir else i * st) + .015 * rng.random(), 'piano', c[j], 3.6 if i == 0 or akhir else 1.8, (.26 if sepi else .32) * (1.05 if i == 0 else .74 + .14 * rng.random()), -.12 + .04 * i, .52)
    if t > 4: P(t, 'cellos', c[1], nx - t + .3, .3, -.2, .24)
    if t > 26 and not sepi: P(t, 'cellos', c[2], nx - t + .3, .28, .2, .2)
for t, p, d in [(2, 74, 2), (15.7, 73, 1), (16.9, 78, 1.4), (20.8, 76, 1), (25.4, 73, 1.4), (26.5, 74, 1.4), (35.4, 76, 1), (36.5, 78, 1.4), (43, 79, 1), (47.8, 81, 1), (52.3, 78, 1.4), (61.5, 73, 1.4), (62.6, 79, 1.4), (66.4, 76, 1), (67.2, 78, 1.6), (68.6, 81, 2.4)]: P(t, 'piano', p, d, .34, .16, .5)
S.seed(5); mu = S.room(S.render(ev, dur=DUR + 4, master=False)[:N], size=.85, mix=.32)[:N]; mu *= .045 / rms(mu)
mix = vo + (mu + air) * duck[:, None]; mix = np.stack([limit(mix[:, i] * 1.5, .9) for i in (0, 1)], 1); mix *= (np.clip(tt / .05, 0, 1) * np.clip((DUR - tt) / 2.2, 0, 1))[:, None]; sf.write(H + '/out/mix.wav', mix.astype(np.float32), SR); print('ok')
