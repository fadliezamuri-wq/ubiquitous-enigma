"""Piano dan cello gubahan sendiri untuk versi panjang (tema yang sama dengan ../rindu-pasir). Output: out/mix.wav"""
import json, os, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.environ['LIB']); H = os.path.dirname(os.path.abspath(__file__))
from core.audio import sampler as S
from core.audio.sfx import SR, bp, limit
D = json.load(open(H + '/data.json')); C = D['cut'] + [D['dur']]; DUR = D['dur']; N = int(DUR * SR); rng = np.random.default_rng(4); rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-12)); ev = []; P = lambda t, i, p, d, v, pan=0, g=.6: ev.append((t, i, p, d, v, pan, g))
G, Em, Cc, Dd, Bm, Am, Gb = [43, 50, 59, 62, 66], [40, 52, 59, 64, 67], [36, 48, 55, 64, 67], [38, 50, 57, 62, 66], [47, 54, 59, 62, 66], [45, 52, 60, 64, 67], [47, 55, 59, 62, 67]
# setiap babak: akord, kekuatan piano, kekuatan cello (0 = tiada), melodi (kedudukan 0..1, nada, panjang)
B = [([G, Bm], .34, 0, [(.24, 78, 1.2), (.5, 74, 2)]), ([Em, Bm], .3, 0, [(.24, 71, 1), (.5, 74, 1.6)]),
 ([G, Cc], .3, .26, [(.08, 74, .8), (.22, 76, .8), (.36, 74, 1.4), (.58, 72, .8), (.72, 71, 1.4)]), ([Gb, Cc], .36, .3, [(.05, 74, .8), (.22, 79, .9), (.42, 78, .8), (.6, 76, 1.4)]),
 ([G, Dd], .4, .32, [(.04, 79, .7), (.18, 81, .7), (.32, 83, 1.4), (.56, 81, .7), (.72, 78, 1.3)]), ([Em, Am], .4, .38, [(.05, 76, .9), (.24, 79, .9), (.46, 76, .8), (.62, 72, 1.6)]),
 ([Cc, Am], .34, .42, [(.08, 79, 1.4), (.34, 76, 1), (.56, 74, 1), (.74, 72, 1.4)]), ([Em], .3, 0, [(.2, 79, 1), (.46, 78, 1.2), (.76, 71, 1.4)]),
 ([Am, Em], .28, .3, [(.12, 72, 1.2), (.4, 71, 1.2), (.66, 67, 1.8)]), ([Em, Bm], .36, .36, [(.15, 79, 1), (.42, 78, 1), (.66, 74, 1.2)]),
 ([Am, Dd], .36, .42, [(.2, 72, 1), (.46, 76, 1.2), (.74, 78, 1)]), ([Cc, Gb], .42, .5, [(.05, 79, .8), (.2, 81, .8), (.36, 83, 1.4), (.6, 86, 1.8)]),
 ([Gb, Cc], .5, .58, [(.04, 83, 1.8), (.4, 81, .8), (.58, 79, 1.8)]), ([Am, Dd], .44, .5, [(.1, 76, 1), (.28, 72, 1.2), (.5, 74, 1), (.68, 78, 1.8)]),
 ([G, Cc, Dd], .44, .5, [(.18, 78, 1.2), (.4, 74, 1.4), (.62, 79, .9), (.78, 78, 1.2)]), ([G], .3, .4, [(.24, 83, 2)])]
assert len(B) == len(C) - 1
for k, (ch, v, ce, mel) in enumerate(B):
    a, b = C[k], C[k + 1]; step = (b - a) / len(ch); last = k == len(B) - 1; o = [0, 2, 3, 4, 3, 2, 4, 3, 2, 3]
    for j, c in enumerate(ch):
        t0 = a + j * step; m = 6 if step < 2.6 else 8 if step < 4 else 10
        if last:
            for i, p in enumerate(c): P(t0 + i * .11, 'piano', p, 4, .32, -.1 + .05 * i)
            P(t0, 'cellos', 43, 3.4, .4, 0, .3)
        else:
            for i in range(m): P(t0 + i * step / m + .012 * rng.random(), 'piano', c[o[i]], 3 if i == 0 else 1.4, v * (1.1 if i == 0 else .72 + .14 * rng.random()), -.15 + .04 * i)
            if ce: P(t0, 'cellos', c[1] if c[1] < 58 else c[1] - 12, step, ce, -.2, .2 + .3 * ce)
    for q, p, d in mel: P(a + q * (b - a), 'piano', p, d, v * .98, .15, .6)
S.seed(5); mu = S.room(S.render(ev, dur=DUR + 4, master=False)[:N], size=.85, mix=.3)[:N]; mu *= .13 / rms(mu); pasir = np.stack([bp(rng.standard_normal(N), 2200, 9000) for _ in (0, 1)], 1); pasir /= rms(pasir); tt = np.arange(N) / SR; env = np.zeros(N) + .12
for c in C[1:-1]: env += np.exp(-((tt - c) / .32) ** 2)
hj = np.stack([bp(rng.standard_normal(N), 700, 6000) for _ in (0, 1)], 1); hj /= rms(hj); a, b = C[5], C[6]; eh = np.clip((tt - a + .3) / 1, 0, 1) * np.clip((b + .4 - tt) / 1, 0, 1) # hujan pada babak payung
grit = .55 + .45 * (rng.random(N // 400 + 1).repeat(400)[:N]); mix = mu + pasir * (env * grit * .011)[:, None] + hj * (eh * .016)[:, None]
mix = np.stack([limit(mix[:, i] * 1.5, .9) for i in (0, 1)], 1); mix *= (np.clip(tt / .15, 0, 1) * np.clip((DUR - tt) / 1.6, 0, 1))[:, None]; sf.write(H + '/out/mix.wav', mix.astype(np.float32), SR); print('ok %.1f s' % (len(mix) / SR))
