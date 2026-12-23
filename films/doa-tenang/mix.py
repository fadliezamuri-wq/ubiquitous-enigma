"""Suara, piano + cello, hujan. Hampir senyap semasa babak tenggelam. Output: out/mix.wav, out/cues.json"""
import json, os, sys, numpy as np, soundfile as sf, soxr
sys.path.insert(0, os.environ['LIB']); H = os.path.dirname(os.path.abspath(__file__))
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, ding, whoosh
D = json.load(open(H + '/data.json')); DUR = D['dur']; N = int(DUR * SR); tt = np.arange(N) / SR; rng = np.random.default_rng(8); rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-12)); TX = {l['id']: l['text'] for l in json.load(open(H + '/voice/lines.json'))}
SENDIRI = os.environ.get('SUARA') == 'sendiri'; VD = 'suara' if SENDIRI else 'voice'; vo = np.zeros(N); vm = np.zeros(N); cues = []
for k, (id, t0, t1, _) in enumerate(D['caps']):
    x, sr = sf.read(f'{H}/out/{VD}/{id}.wav'); x = hp(soxr.resample(x, sr, SR), 80); x = compress(x / np.abs(x).max() * .9, thr=.2, ratio=2.6, att=.004, rel=.15); x *= .12 / rms(x[np.abs(x) > .02]); e = t0 + len(x) / SR; assert e <= t1, (id, e, t1); i = int(t0 * SR); vo[i:i + len(x)] += x; vm[i:i + len(x)] = 1; cues.append(dict(t0=t0, t1=t1 if k < len(D['caps']) - 1 else t0 + 2.5, text=TX[id]))
json.dump(cues, open(H + '/out/cues.json', 'w'), ensure_ascii=False); wet = S.room(np.stack([vo, vo], 1), size=.6, mix=.16)[:N]
lvl = lambda p: np.interp(tt, *zip(*p))
r = np.stack([bp(rng.standard_normal(N), 500, 7000) + .7 * lp(rng.standard_normal(N), 500) for _ in (0, 1)], 1); r /= rms(r); rain = r * (lvl([(0, .3), (1.5, .5), (8, .5), (8.6, 1), (11.8, 1), (12.6, .4), (23.4, .3), (24.4, .9), (29, .25), (45.6, .25), (46.4, 0), (52, 0), (53, .22), (62, .3), (68, 0), (DUR, 0)]) * .013)[:, None]
laut = lp(rng.standard_normal(N), 140); laut /= rms(laut); rain += (laut * lvl([(0, 0), (45.8, 0), (46.8, 1), (51.6, 1), (52.8, 0), (DUR, 0)]) * .02)[:, None]
fo = np.zeros((N, 2)); drip = lambda f: np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * np.linspace(0, 1, int(.12 * SR)))) / SR) * np.exp(-np.arange(int(.12 * SR)) / SR / .025) * .05
for i in range(14): add(fo, drip(500 + 500 * rng.random()), 47 + rng.random() * 4.5, 1, rng.random() - .5)
add(fo, ding(.05), 56, 1, .2); add(fo, whoosh(1.2, .04), 40.7)
ev = []; P = lambda t, i, p, d, v, pan=0, g=.5: ev.append((t, i, p, d, v, pan, g))
Am, Fm, C, G, Dm, E, Em = [45, 52, 60, 64, 69], [41, 48, 57, 60, 65], [48, 55, 60, 64, 67], [43, 50, 59, 62, 67], [38, 50, 57, 62, 65], [40, 47, 56, 59, 64], [40, 52, 59, 64, 67]
prog = [(0, Am), (4, Fm), (8, C), (12, G), (16, Am), (20, Fm), (24, Dm), (28, Am), (32, Fm), (36, E), (40, Am), (44, Fm), (52.6, Dm), (56.6, Am), (60.6, Fm), (64.6, C), (68.6, Fm), (71.0, C)]
for n, (t, c) in enumerate(prog):
    v = .34 if t < 24 else .42; last = t >= 71
    for i, p in enumerate(c if last else [c[0], c[1], c[2], c[3], c[4], c[3], c[2], c[3]]):
        if t == 44 and i > 3: break
        P(t + (i * .06 if last else i * .5) + rng.random() * .02, 'piano', p, 3.2 if last or i == 0 else 1.6, v * (1.1 if i == 0 else .85 + .15 * rng.random()), -.1 + i * .04, .62)
    if 24 <= t < 46 or 56 < t < 72: P(t, 'cellos', c[0] + (12 if c[0] < 40 else 0), 2.8 if last else 4.0, .4, -.2, .3); P(t, 'cellos', c[2], 2.8 if last else 4.0, .35, .15, .2)
for t, p, d in [(2, 76, 1.5), (3.5, 72, 2), (10, 79, 1.4), (11.4, 76, 1.6), (18, 72, 1.5), (19.5, 71, 2), (26, 77, 1.5), (27.5, 76, 2.2), (42, 81, 1.5), (43.5, 79, 2), (62.6, 77, 1.5), (64.6, 79, 1.5), (66.6, 84, 2.4), (70, 81, 1)]: P(t, 'piano', p, d, .36, .15, .5)
S.seed(5); mu = S.room(S.render(ev, dur=DUR + 4, master=False)[:N], size=.8, mix=.28)[:N]; k = int(.3 * SR); duck = np.convolve(vm, np.ones(k) / k, 'same'); mu *= .12 * 10 ** (-9 / 20) / rms(mu[np.abs(mu).max(1) > .001]); mu *= (1 - (.55 if SENDIRI else .3) * duck)[:, None]; mu *= lvl([(0, 1), (45.6, 1), (47.2, .12), (52.2, .12), (52.6, 1), (DUR, 1)])[:, None]
mix = wet + mu + rain + fo; m = vm > 0; print('suara lawan muzik+hujan %.1f dB' % (20 * np.log10(rms(vo[m]) / rms((mu + rain)[m])))); c = .12 * 10 ** (11.5 / 20); mix = np.stack([limit(mix[:, i] / c * .9, .9) for i in (0, 1)], 1); mix *= np.clip((DUR - tt) / 1.6, 0, 1)[:, None]; sf.write(H + ('/out/mix-sendiri.wav' if SENDIRI else '/out/mix.wav'), mix.astype(np.float32), SR); x = S.credits(['piano', 'cellos']); open(H + '/out/instrumen.txt', 'w').write(x if isinstance(x, str) else '\n'.join(x))
