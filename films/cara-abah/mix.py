"""Suara asal (diasingkan daripada muzik lama) + piano dan cello baharu + hujan. Perlu out/vokal.wav. Output: out/mix.wav"""
import json, os, sys, numpy as np, soundfile as sf, soxr
sys.path.insert(0, os.environ['LIB']); H = os.path.dirname(os.path.abspath(__file__))
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, compress, limit
D = json.load(open(H + '/data.json')); DUR = D['dur']; N = int(DUR * SR); tt = np.arange(N) / SR; rng = np.random.default_rng(12); rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-12))
v, sr = sf.read(H + '/out/vokal.wav'); v = soxr.resample(v.mean(1), sr, SR); v = hp(v, 75)[:int(77.6 * SR)]; v[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR)); v = np.pad(v, (0, N - len(v)))
v = compress(v, thr=.25, ratio=2, att=.006, rel=.15); v *= .13 / rms(v[np.abs(v) > .02]); vo = S.room(np.stack([v, v], 1), size=.4, mix=.07)[:N]
e = np.sqrt(np.maximum(lp(v ** 2, 2.5), 0)); duck = 1 - .45 * np.clip(e / .07, 0, 1)
lvl = lambda p: np.interp(tt, *zip(*p))
r = np.stack([bp(rng.standard_normal(N), 450, 6500) + .6 * lp(rng.standard_normal(N), 400) for _ in (0, 1)], 1); r /= rms(r)
rain = r * (lvl([(0, .5), (1, .8), (3, .8), (3.5, .2), (8.3, .2), (8.8, 1.3), (12.8, 1.3), (13.3, .35), (26.8, .2), (32.8, .2), (33.4, .8), (43.3, .8), (44, .25), (50.6, .2), (51.2, 0), (61.5, 0), (62, .7), (66, .7), (71, .05), (DUR, 0)]) * .010)[:, None]
ev = []; P = lambda t, i, p, d, vel, pan=0, g=.5: ev.append((t, i, p, d, vel, pan, g))
Dm, Bb, F, C, Gm, A, Am = [38, 50, 57, 62, 65], [46, 53, 58, 62, 65], [41, 53, 57, 60, 65], [48, 55, 60, 64, 67], [43, 50, 58, 62, 67], [45, 52, 57, 61, 64], [45, 52, 57, 60, 64]
prog = [(0, Dm), (3.2, Dm), (5.9, Bb), (8.5, Gm), (10.8, Dm), (13.05, Bb), (15.8, F), (18.55, Gm), (21.6, Dm), (24.2, A), (26.95, Dm), (29.9, Bb), (33.0, Gm), (35.9, Dm), (37.8, Bb), (40.6, A), (43.55, Dm), (46.0, Bb), (48.1, F), (50.75, Gm), (53.9, Bb), (57.2, F), (59.6, C), (61.65, Dm), (64.5, Bb), (66.6, F), (69.7, C), (72.8, Bb), (75.6, C), (77.6, F)]
for k, (t, c) in enumerate(prog):
    akhir = k == len(prog) - 1; nx = 80.5 if akhir else prog[k + 1][0]; st = (nx - t) / 6; hd = 50.7 < t < 61.5; vv = .25 if hd else .33 + .05 * (37 < t < 50)
    for i, j in enumerate([0, 1, 2, 3, 4] if akhir else [0, 2, 3, 4, 3, 2]):
        if hd and i % 2: continue
        P(t + (i * .15 if akhir else i * st) + .015 * rng.random(), 'piano', c[j], 3.6 if i == 0 or akhir else 1.8, vv * (1.05 if i == 0 else .74 + .14 * rng.random()), -.12 + .05 * i, .55)
    if t >= 8: P(t, 'cellos', c[1], nx - t + .3, .3 + .08 * (37 < t < 50), -.2, .24)
    if t >= 26: P(t, 'cellos', c[2], nx - t + .3, .27, .2, .18)
for t, p, d in [(1.6, 69, 1.4), (4.6, 74, 1.3), (7.2, 77, 1.2), (12.6, 74, 1), (16.3, 72, 1.6), (21.2, 70, 1), (23.9, 69, 1), (26.4, 73, 1), (29.3, 74, 1.4), (32.6, 77, 1), (37.4, 81, 1.2), (39.2, 79, 1), (40.6, 76, 1.5), (43.0, 73, 1), (45.9, 77, 1.5), (48.0, 76, 1), (50.4, 72, 1.5), (61.2, 76, 1), (64.3, 77, 1.4), (66.4, 79, 1), (69.3, 81, 1.4), (70.9, 79, 1), (72.6, 77, 1.5), (75.5, 76, 1), (76.6, 79, 1), (77.9, 81, 2.6)]: P(t, 'piano', p, d, .34, .16, .5)
S.seed(5); mu = S.room(S.render(ev, dur=DUR + 4, master=False)[:N], size=.85, mix=.32)[:N]; mu *= .045 / rms(mu)
mix = vo + (mu + rain) * duck[:, None]; mix = np.stack([limit(mix[:, i] * 1.5, .9) for i in (0, 1)], 1); mix *= (np.clip(tt / .05, 0, 1) * np.clip((DUR - tt) / 2.2, 0, 1))[:, None]; sf.write(H + '/out/mix.wav', mix.astype(np.float32), SR); print('ok')
