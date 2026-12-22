"""Suara, bunyi kesan dan muzik komik. Tiada muzik di bawah lafaz zikir dan hadis. Output: out/mix.wav, out/cues.json"""
import json, os, sys, numpy as np, soundfile as sf, soxr
LIB = os.environ['LIB']; sys.path.insert(0, LIB); H = os.path.dirname(os.path.abspath(__file__))
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, whoosh, thump, ding, pop, step, clack
TL = json.load(open(H + '/timeline.json')); TX = {l['id']: l['text'] for l in json.load(open(H + '/voice/lines.json'))}; DUR = TL['dur']; N = int(DUR * SR); rng = np.random.default_rng(4)
nz = lambda d: rng.standard_normal(int(d * SR)); rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-12)); U = lambda d: np.arange(int(d * SR)) / SR
vo = np.zeros(N); vm = np.zeros(N); cues = []
for k, (id, t0, t1, _) in enumerate(TL['lines']):
    x, sr = sf.read(f'{H}/out/voice/{id}.wav'); x = hp(soxr.resample(x, sr, SR), 85); x = compress(x / np.abs(x).max() * .9, thr=.2, ratio=3, att=.003, rel=.12); x *= .12 / rms(x[np.abs(x) > .02])
    e = t0 + len(x) / SR; nxt = TL['lines'][k + 1][1] if k + 1 < len(TL['lines']) else DUR; assert e <= min(nxt, t1 + .05), (id, e, t1, nxt)
    i = int(t0 * SR); vo[i:i + len(x)] += x; vm[i:i + len(x)] = 1; cues.append(dict(t0=t0, t1=t1, text=TX[id]))
json.dump(cues, open(H + '/out/cues.json', 'w'), ensure_ascii=False)
fo = np.zeros((N, 2)); A = lambda x, t, v=1, p=0: add(fo, x, t, v, p)
boing = lambda f=180, d=.5, v=.3: np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * np.sin(2 * np.pi * 13 * U(d)) * np.exp(-U(d) / .2)) * (1 + .8 * U(d))) / SR) * np.exp(-U(d) / .16) * v
slide = lambda a, b, d, v=.13: np.sin(2 * np.pi * np.cumsum(np.geomspace(a, b, int(d * SR))) / SR) * np.minimum(1, U(d) / .02) * np.minimum(1, (d - U(d)) / .06) * v
tick = lambda v=.12: bp(nz(.03), 1800, 5200) * np.exp(-U(.03) / .004) * v * 3
crick = lambda v=.05: sum((np.sin(2 * np.pi * 4300 * U(.3)) * (np.sin(2 * np.pi * 38 * U(.3)) > .2) * np.minimum(1, U(.3) / .05) * np.minimum(1, (.3 - U(.3)) / .08) * v,))
fly = lambda d, v=.03: lp(np.sign(np.sin(2 * np.pi * np.cumsum(190 + 25 * np.sin(2 * np.pi * 1.7 * U(d))) / SR)), 1600) * v * (.6 + .4 * np.sin(2 * np.pi * .9 * U(d)))
A(thump(.9, 80), .12); A(clack(.8, .4), .2); A(clack(1.3, .35), .55, 1, .5); A(fly(1.5), .45, 1, .2); A(fly(1.1), 46.1, 1, .2)
A(slide(520, 240, .8), 2.35); A(whoosh(.3, .2), 1.9)
for i in range(11): A(tick(), 4.1 + i * .52, 1, .1 if i % 2 else -.1)
for t in (6.75, 9.3): A(lp(nz(.7), 420) * np.sin(np.pi * U(.7) / .7) ** 2 * (1 + .8 * np.sign(np.sin(2 * np.pi * 27 * U(.7)))) * .16, t, 1, -.5)      # dengkur
A(whoosh(.35, .35), 9.78); [A(ding(.12) * .7, 9.95 + i * .09, 1, -.4 + i * .2) for i in range(5)]; A(bp(nz(2.2), 2500, 8000) * np.sin(np.pi * U(2.2) / 2.2) * .02, 10)      # mendesis
A(boing(220, .5, .32), 12.25); A(boing(330, .4, .22), 12.6); [A(pop(.25), 12.95 + i * .2, 1, .3) for i in range(3)]
for i in range(int(3.8 * 26)): A(tick(.05 + .05 * (i % 2)), 13.72 + i / 26, 1, .5)                                                               # biji tasbih laju
u = U(3.85); A(bp(nz(3.85), 250, 1500) * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(9 + 6 * u / 3.85) / SR)) * .13, 13.7, 1, .4); [A(whoosh(.16, .16), 13.75 + i * .235, 1, (-.4, .4)[i % 2]) for i in range(16)]
A(slide(900, 140, .35, .16), 17.5); A(boing(260, .35, .2), 17.62); [A(tick(.1), 20.35 + i * .22 + i * i * .02, 1, .4) for i in range(5)]; A(crick(), 20.75, 1, .5); A(crick(.06), 21.2, 1, .5)
A(whoosh(.3, .22), 21.6); A(pop(.4), 24.42); [A(thump(.5, 62), 24.6 + i * .7) for i in range(4)]; A(whoosh(.4, .16), 27.7)
A(pop(.35), 33.2); [A(step(.55), 35.55 + i * .35, 1, -.4 + i * .1) for i in range(5)]
A(hp(slide(700, 1500, .28, .09), 500), 37.25); A(boing(300, .4, .26), 37.24, 1, .3); [A(clack(1.4, .25), 37.5 + i * .15) for i in range(4)]
A(whoosh(.4, .2), 42.3); A(clack(.7, .4), 42.85); A(whoosh(.35, .4), 45.58); A(slide(400, 1300, .3, .1), 45.6)
A(ding(.13), 48.05, 1, .2); [A(pop(.4), t) for t in (50.35, 51.15)]
# muzik
ev = []; P = lambda t, i, p, d, v, pan=0, g=.5: ev.append((t, i, p, d, v, pan, g))
for i, (a, b) in enumerate([(45, 57), (40, 56), (43, 55), (40, 52)]): P(.1 + i * .95, 'tuba_stac', a - 0 if a > 32 else a, .6, .6, -.1, .6); P(.1 + i * .95 + .47, 'bassoon_stac', b, .4, .55, .2, .5)
for i, p in enumerate([60, 64, 67, 72, 76]): P(9.9 + i * .05, 'trumpet_stac', p, .35, .75, 0, .5)
for i in range(6): P(10.35 + i * .3, 'violins_pizz', (72, 76, 79, 76, 72, 79)[i], .25, .55, .2, .5); P(10.35 + i * .3, 'contrabass_pizz', (36, 43)[i % 2], .3, .6, 0, .7)
q = .118; mel = [81, 80, 81, 76, 77, 76, 72, 74, 76, 74, 72, 71, 69, 71, 72, 74]                                                                    # lumba lari
for i in range(32): P(13.72 + i * q, 'xylophone', mel[i % 16] + (12 if i > 23 else 0) - 0, .12, .62, .25, .45); (i % 2 == 0) and P(13.72 + i * q, 'contrabass_pizz', (33 + 12, 40, 38, 40)[(i // 2) % 4], .16, .7, 0, .8); (i % 2) and P(13.72 + i * q, 'violins_spic', (64, 69)[(i // 2) % 2], .1, .55, -.25, .4)
def jalan(t0, t1, ch):                                                                                                                                # rentak ustaz / Mak Kiah
    n = int((t1 - t0) / .3)
    for i in range(n): c = ch[(i // 4) % len(ch)]; t = t0 + i * .3; (i % 2 == 0) and P(t, 'contrabass_pizz', c[0], .3, .6, 0, .75); (i % 2) and [P(t, 'violins_pizz', p, .2, .4, .25, .32) for p in c[1:]]; P(t, 'marimba', (c[1:] + [c[2]])[i % 4] + 12, .25, .4, -.25, .35)
K = [[36, 64, 67, 72], [45, 64, 69, 72], [41, 65, 69, 72], [43, 62, 67, 71]]
jalan(21.75, 27.5, K); jalan(33.1, 37.0, K[2:] + K[:2]); jalan(42.5, 45.4, K)
for t, c in [(39.4, K[0]), (40.4, K[2]), (41.4, K[3])]: [P(t + i * .12, 'kalimba', p if p < 74 else p - 12, 1.2, .5, .1, .6) for i, p in enumerate(c[1:])]
for t, c in [(48.2, K[2]), (49.2, K[3])]: [P(t + i * .11, 'kalimba', p, 1.3, .6, .1, .7) for i, p in enumerate(c[1:])]
jalan(50.25, 52.6, K[:1] + K[2:3] + K[3:]); [P(52.75 + i * .02, 'marimba', p, .8, .7, 0, .6) for i, p in enumerate([48, 60, 64, 67, 72])]; P(52.75, 'contrabass_pizz', 36, .8, .8, 0, .9); P(52.75, 'trumpet_stac', 72, .3, .6, 0, .4)
S.seed(3); mu = S.room(S.render(ev, dur=DUR + 3, master=False)[:N], size=.25, mix=.1)
for a, b in [(3.9, 9.85), (17.55, 21.7), (27.8, 33.05), (45.5, 48.15)]: i, j = int(a * SR), int(b * SR); mu[i:j] = 0; f = int(.04 * SR); mu[i - f:i] *= np.linspace(1, 0, f)[:, None]      # senyap yang sebenar
k = int(.15 * SR); duck = np.convolve(vm, np.ones(k) / k, 'same'); on = np.abs(mu).max(1) > .001; mu *= .12 * 10 ** (-5 / 20) / rms(mu[on]); mu *= (1 - .5 * duck)[:, None]; fo *= (1 - .35 * duck)[:, None]
mix = mu + fo * .9 + vo[:, None]; m = (vm > 0) & on; print('suara lawan muzik %.1f dB, lawan kesan %.1f dB' % (20 * np.log10(rms(vo[m]) / rms(mu[m])), 20 * np.log10(rms(vo[vm > 0]) / rms(fo[vm > 0]))))
c = rms(vo[vm > 0]) * 10 ** (11 / 20); mix = np.stack([limit(mix[:, i] / c * .9, .9) for i in (0, 1)], 1); mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))[:, None]; sf.write(H + '/out/mix.wav', mix.astype(np.float32), SR)
open(H + '/out/instrumen.txt', 'w').write((lambda r: r if isinstance(r, str) else '\n'.join(r))(S.credits(sorted({e[1] for e in ev}))))
