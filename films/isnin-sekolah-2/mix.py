"""Muzik dan bunyi 8-bit, semuanya disintesis. Output: out/mix.wav"""
import json, os, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.environ['LIB']); H = os.path.dirname(os.path.abspath(__file__))
from core.audio.sfx import SR, lp, hp, add, limit
D = json.load(open(H + '/data.json')); K = 1; DUR = D['dur'] * K; N = int(DUR * SR); rng = np.random.default_rng(3); mu = np.zeros(N); fx = np.zeros(N)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def nada(f, d, duti=.5, jenis='sq', tau=None, f2=None, a=.004):
    n = int(d * SR); u = np.arange(n) / SR; fr = np.linspace(f, f2 or f, n); p = np.cumsum(fr) / SR % 1; x = (p < duti) * 2. - 1 if jenis == 'sq' else 4 * np.abs(p - .5) - 1; e = np.minimum(1, u / a) * np.minimum(1, (d - u) / .012); return x * e * (np.exp(-u / tau) if tau else 1)
def bising(d, tau, k=1): n = int(d * SR); x = np.repeat(rng.choice([-1., 1.], n // k + 1), k)[:n]; return x * np.exp(-np.arange(n) / SR / tau)
def put(b, x, t, v):
    i = int(t * (K if b is fx else 1) * SR)
    if i < N: x = x[:N - i]; b[i:i + len(x)] += x * v
def lagu(t0, t1, bpm, akord, melodi, v=.1, dram=True, pecah=2):
    t0 *= K; t1 *= K; q = 60 / bpm; k = 0; t = t0
    while t < t1 - .02:
        c = akord[(k // 8) % len(akord)]; m = melodi[k % len(melodi)]
        if k % pecah == 0: put(mu, nada(hz(c[0] - 12 + (12 if k % 4 == 2 else 0)), q * .45, jenis='tri'), t, v * 2.1)
        put(mu, nada(hz(c[k % len(c)] + 12), q * .24, .25, tau=.09), t, v * .5)
        if m: put(mu, nada(hz(m), q * .5, .5, tau=.3), t, v)
        if dram:
            if k % 4 == 0: put(mu, nada(150, .1, jenis='tri', f2=45, tau=.06), t, v * 3)
            if k % 4 == 2: put(mu, bising(.12, .04, 2), t, v * .9)
            put(mu, bising(.03, .012), t, v * .35)
        t += q / 2; k += 1
C, G, Am, Fm, Em, Dm = [60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60], [52, 55, 59], [50, 53, 57]
lagu(.1, 3.1, 156, [C, G, Am, Fm], [72, 0, 76, 79, 0, 76, 72, 0, 74, 0, 79, 83, 0, 79, 74, 0])
lagu(3.4, 9.0, 112, [C, Am, Fm, G], [76, 0, 79, 0, 84, 0, 79, 0, 76, 0, 72, 0, 76, 0, 0, 0], .07)
lagu(9.4, 16.8, 76, [Am, Fm, Dm, Em], [81, 0, 0, 79, 77, 0, 76, 0, 77, 0, 0, 76, 74, 0, 72, 0], .08, False)
lagu(17.4, 20.6, 120, [Am, Am], [57, 0, 0, 60, 0, 0, 59, 0, 57, 0, 0, 56, 0, 0, 57, 0], .09)
lagu(24.8, 32.2, 138, [C, Fm, G, C], [76, 0, 79, 0, 76, 74, 72, 0, 77, 0, 81, 0, 79, 77, 76, 0, 74, 0, 79, 0, 77, 74, 71, 0], .075)
lagu(32.7, 35.5, 70, [Am, Fm], [69, 0, 0, 0, 72, 0, 0, 0], .06, False)
lagu(36.6, 38.5, 176, [C, G], [84, 83, 84, 0, 88, 0, 84, 0, 83, 79, 83, 0, 86, 0, 83, 0], .11)
lagu(44.7, 48.6, 156, [C, G, Am, Fm], [72, 0, 76, 79, 0, 76, 72, 0, 74, 0, 79, 83, 0, 79, 74, 0], .1)
for x in (72, 76, 79, 84): put(mu, nada(hz(x), .7, tau=.35), 48.65, .05)
# bunyi kesan
NADA = {'ANAK': 620, 'MAK': 440, 'AYAH': 190, 'PAK GUARD': 150, 'CIKGU': 520, '!': 300}
for a, b, n, s in D['dialog']:
    for k in range(0, len(s.replace('|', '')), 2): put(fx, nada(NADA[n] * (1 + .12 * rng.random()), .034, .25), a + k / 75, .05)
put(fx, bising(.22, .07, 5), .05, .2)
for i, x in enumerate((79, 84, 88)): put(fx, nada(hz(x), .09), 6.75 + i * .07, .1)
put(fx, nada(300, .5, f2=1500), 7.6, .13); put(fx, bising(.4, .14, 2), 7.6, .12)
for i in range(7): put(fx, nada(620 - 30 * i, .42, .3, f2=420 - 20 * i, tau=.3), 9.35 + i * .95, .085)
for i, x in enumerate((72, 76)): put(fx, nada(hz(x), .12), 12.75 + i * .12, .1)
for i in range(8): put(fx, nada(300 + 60 * (i % 2), .05, jenis='tri', f2=400), 17.6 + i * .38, .16)
put(fx, nada(200, .35, .3, f2=900), 20.7, .15)
for i in range(2): put(fx, nada(2300, .28, f2=2500), 21.2 + i * .34, .05)
for i in range(4): put(fx, nada(500 + 90 * i, .1, f2=800 + 90 * i), 27.0 + i * .12, .09)
for i, x in enumerate((72, 76, 79, 84, 88)): put(fx, nada(hz(x), .1), 28.45 + i * .07, .11)
for i in range(5): put(fx, nada(1400 if i % 2 else 1000, .03, jenis='tri'), 32.7 + i * .55, .12)
for i in range(3): put(fx, nada(1400, .04, jenis='tri'), 35.7 + i * .28, .2)
for i in range(3):
    for j in range(8): put(fx, nada(1050 if j % 2 else 850, .045), 38.65 + i * .6 + j * .045, .1)
put(fx, bising(.5, .16, 6), 41.6, .28)
for i, x in enumerate((60, 59, 58, 57)): put(fx, nada(hz(x), .3 if i < 3 else .9, .4, tau=.6), 41.9 + i * .32, .12)
for t in (44.7, 45.6, 46.4): put(fx, nada(hz(84), .07), t, .09); put(fx, nada(hz(91), .2, tau=.1), t + .07, .09)
mix = lp(hp(mu * .9 + fx * 1.15, 40), 11000); mix = limit(mix * 1.6, .88); tt = np.arange(N) / SR; mix *= np.clip((DUR - tt) / .5, 0, 1); sf.write(H + '/out/mix.wav', np.stack([mix, mix], 1).astype(np.float32), SR); print('ok')
