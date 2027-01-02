"""Muzik dan bunyi 8-bit, semuanya disintesis. Output: out/mix.wav"""
import json, os, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.environ['LIB']); H = os.path.dirname(os.path.abspath(__file__))
from core.audio.sfx import SR, lp, hp, add, limit
D = json.load(open(H + '/data.json')); K = D['lambat']; DUR = D['dur'] * K; N = int(DUR * SR); rng = np.random.default_rng(3); mu = np.zeros(N); fx = np.zeros(N)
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
lagu(1.25, 4.3, 156, [C, G, Am, Fm], [72, 0, 76, 79, 0, 76, 72, 0, 74, 0, 79, 83, 0, 79, 74, 0])
lagu(4.5, 10.2, 84, [Am, Fm], [0, 0, 69, 0, 72, 0, 71, 0, 69, 0, 0, 0, 65, 0, 0, 0], .065, False)
lagu(13, 21.0, 168, [Am, Am, Fm, Em], [81, 0, 81, 80, 81, 0, 76, 0, 77, 0, 77, 76, 77, 0, 72, 0, 74, 76, 77, 0, 81, 0, 77, 0, 76, 0, 80, 0, 83, 0, 80, 0], .085)
lagu(23.0, 26.3, 168, [C, G], [84, 83, 84, 0, 79, 0, 84, 0, 83, 79, 83, 0, 86, 0, 83, 0], .085)
lagu(26.5, 32.4, 120, [C, Fm, G, C], [76, 0, 79, 0, 76, 74, 72, 0, 77, 0, 81, 0, 79, 77, 76, 0, 74, 0, 79, 0, 77, 74, 71, 0, 72, 0, 76, 0, 72, 0, 0, 0], .075)
lagu(32.7, 36.3, 138, [Dm, G, C, Am], [74, 0, 77, 0, 81, 0, 77, 0, 79, 0, 83, 0, 79, 0, 74, 0], .075)
lagu(39.2, 43.4, 184, [Fm, G, C, C], [77, 79, 81, 0, 84, 0, 81, 0, 79, 81, 83, 0, 86, 0, 83, 0, 84, 0, 79, 0, 84, 0, 88, 0], .085)
lagu(48, 52.2, 156, [C, G, Am, Fm], [72, 0, 76, 79, 0, 76, 72, 0, 74, 0, 79, 83, 0, 79, 74, 0], .1)
for m in (72, 76, 79, 84): put(mu, nada(hz(m), .7, tau=.35), 52.2 * K, .05)
# bunyi kesan
for i in range(3): put(fx, nada(880, .18, f2=660), .05 + i * .4, .13); put(fx, nada(660, .18, f2=880), .23 + i * .4, .13)
for t in (1.25, 1.7, 2.0): put(fx, bising(.22, .07, 5), t, .2); put(fx, nada(200, .2, f2=60, tau=.1), t, .2)
NADA = {'ANAK': 620, 'MAK': 440, 'AYAH': 190, 'PAK GUARD': 150, '!': 300}
for a, b, n, s in D['dialog']:
    for k in range(0, len(s.replace('|', '')), 2): put(fx, nada(NADA[n] * (1 + .12 * rng.random()), .034, .25), a + k / 75, .05)
for t in (7, 8, 9): put(fx, nada(hz(76), .07), t, .07); put(fx, nada(hz(83), .14, tau=.08), t + .07, .07)
put(fx, bising(.5, .16, 6), 10.35, .3); put(fx, nada(500, .8, f2=70), 10.4, .13)
put(fx, nada(260, .5, .3, f2=620), 13.9, .16); put(fx, nada(110, .25), 15.3, .12); put(fx, nada(90, .35), 15.55, .12)
put(fx, nada(300, .9, jenis='tri', f2=40), 17.8, .25); put(fx, bising(.3, .1, 3), 19.1, .1)
put(fx, nada(260, .6, .3, f2=900), 21.7, .18); put(fx, bising(.8, .22, 8), 22.1, .35); put(fx, nada(300, .6, f2=40), 22.1, .2)
for i, m in enumerate((72, 76, 79, 84, 88)): put(fx, nada(hz(m), .09), 23.02 + i * .07, .1)
for i, m in enumerate((84, 79)): put(fx, nada(hz(m), .12), 24.7 + i * .14, .08)
for i in range(6): put(fx, nada(300 + 90 * (i % 2), .07, f2=420, jenis='tri'), 26.8 + i * .33, .2)
for i, m in enumerate((67, 66, 65, 64)): put(fx, nada(hz(m - 7), .26 if i < 3 else .7, .4, tau=.5), 29.05 + i * .28, .11)
for i in range(9): put(fx, nada(250 + 300 * rng.random(), .09, jenis='tri', f2=800), 30.3 + i * .22, .13)
put(fx, nada(hz(88), .07), 33.0, .09); put(fx, nada(hz(93), .3, tau=.15), 33.07, .09)
for i in range(5):
    t = 33.9 + i * .5; put(fx, nada(hz(88 - 3 * i), .06), t, .11); put(fx, nada(hz(83 - 3 * i), .2, tau=.1), t + .06, .11); put(fx, bising(.16, .05), t, .07)
for i, m in enumerate((60, 59, 58, 57)): put(fx, nada(hz(m), .3 if i < 3 else .9, .4, tau=.6), 36.45 + i * .32, .12)
for i in range(14): put(fx, bising(.03, .012, 3), 39.2 + i * .14, .12)
for i, m in enumerate((79, 84, 88, 91)): put(fx, nada(hz(m), .1), 41.15 + i * .08, .1)
put(fx, nada(330, .9, f2=60), 43.4, .14); put(fx, bising(.4, .12, 8), 44.2, .28); put(fx, nada(70, .5, tau=.25), 44.2, .25)
for i in range(5):
    for j in range(3): put(fx, nada(4300, .03, jenis='tri'), 45.1 + i * .55 + j * .05, .09)
w = lp(rng.standard_normal(int(2.3 * SR)), 700); put(fx, w / np.abs(w).max() * np.sin(np.linspace(0, np.pi, len(w))) ** 2, 45.5, .12)
for t in (48.0, 48.8, 49.6, 50.4): put(fx, nada(hz(84), .07), t, .09); put(fx, nada(hz(91), .2, tau=.1), t + .07, .09)
mix = lp(hp(mu * .9 + fx * 1.15, 40), 11000); mix = limit(mix * 1.6, .88); tt = np.arange(N) / SR; mix *= np.clip((DUR - tt) / .5, 0, 1); sf.write(H + '/out/mix.wav', np.stack([mix, mix], 1).astype(np.float32), SR); print('ok')
