"""Piano dan cello gubahan sendiri (G major, perlahan), dengan bunyi pasir pada setiap pertukaran. Output: out/mix.wav"""
import json, os, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.environ['LIB']); H = os.path.dirname(os.path.abspath(__file__))
from core.audio import sampler as S
from core.audio.sfx import SR, bp, limit
D = json.load(open(H + '/data.json')); C = D['cut'] + [D['dur']]; DUR = D['dur']; N = int(DUR * SR); rng = np.random.default_rng(4); rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-12)); ev = []; P = lambda t, i, p, d, v, pan=0, g=.6: ev.append((t, i, p, d, v, pan, g))
G, Em, Cc, Dd, Bm, Am, Gb = [43, 50, 59, 62, 66], [40, 52, 59, 64, 67], [36, 48, 55, 64, 67], [38, 50, 57, 62, 66], [47, 54, 59, 62, 66], [45, 52, 60, 64, 67], [47, 55, 59, 62, 67]
prog = [[G, Bm], [Em], [Cc, Gb], [Am], [Em, Bm], [Cc, Dd], [Gb, Cc], [Am, Dd], [G]]
for k, ch in enumerate(prog):
    a, b = C[k], C[k + 1]; n = len(ch); step = (b - a) / n; v = [.34, .32, .3, .32, .36, .46, .5, .44, .3][k]
    for j, c in enumerate(ch):
        t0 = a + j * step; m = 6 if step < 2.6 else 8 if step < 4 else 10; o = [0, 2, 3, 4, 3, 2, 4, 3, 2, 3]; last = k == 8
        if last: [P(t0 + i * .11, 'piano', p, 4, .32, -.1 + .05 * i) for i, p in enumerate(c)]
        else:
            for i in range(m): P(t0 + i * step / m + .012 * rng.random(), 'piano', c[o[i]], 3 if i == 0 else 1.4, v * (1.1 if i == 0 else .72 + .14 * rng.random()), -.15 + .04 * i)
        if k >= 3 and not last: P(t0, 'cellos', c[1] if c[1] < 58 else c[1] - 12, step, .34 + .03 * k, -.2, .24 + .02 * k)
        if last: P(t0, 'cellos', 43, 3.4, .4, 0, .3)
for t, p, d, v in [(1.2, 78, 1.2, .3), (2.5, 74, 2, .3), (6.0, 71, 1, .3), (7.0, 74, 1.4, .3), (9.6, 79, 1, .3), (10.8, 78, 1.2, .28), (12, 74, .9, .26), (14, 72, 1, .34), (15.2, 76, 1.2, .34), (17.2, 79, 1, .36), (18.4, 78, 1, .34), (19.4, 74, 1, .34), (20.9, 76, .7, .46), (21.6, 79, .7, .48), (22.5, 81, 1, .5), (23.5, 78, .9, .46), (24.8, 83, 1.8, .54), (26.8, 81, .8, .48), (27.6, 79, 1.8, .48), (30.4, 76, 1, .42), (31.6, 72, 1.2, .4), (33, 74, 1, .4), (34.2, 78, 1.8, .4), (37.6, 83, 2, .28)]: P(t, 'piano', p, d, v, .15, .6)
S.seed(5); mu = S.room(S.render(ev, dur=DUR + 4, master=False)[:N], size=.85, mix=.3)[:N]; mu *= .13 / rms(mu); fx = np.zeros((N, 2)); pasir = np.stack([bp(rng.standard_normal(N), 2200, 9000) for _ in (0, 1)], 1); pasir /= rms(pasir); tt = np.arange(N) / SR; env = np.zeros(N)
for c in C[1:-1]: env += np.exp(-((tt - c) / .32) ** 2)
env += .8 * np.exp(-((tt - 4.0) / .5) ** 2) + .12; grit = .55 + .45 * (rng.random(N // 400 + 1).repeat(400)[:N]); mix = mu + pasir * (env * grit * .011)[:, None]
mix = np.stack([limit(mix[:, i] * 1.5, .9) for i in (0, 1)], 1); mix *= (np.clip(tt / .15, 0, 1) * np.clip((DUR - tt) / 1.6, 0, 1))[:, None]; sf.write(H + '/out/mix.wav', mix.astype(np.float32), SR); print('ok %.1f s' % (len(mix) / SR))
