"""Suara asal (out/sumber.mp4, 0–44.85 s) + bunyi kesan ringan; penutup dengan marimba. Output: out/mix.wav, out/film/lips.json"""
import json, os, sys, subprocess, numpy as np
LIB = os.environ['LIB']; sys.path.insert(0, LIB); H = os.path.dirname(os.path.abspath(__file__)); import soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR, bp, hp, add, whoosh, thump, ding, pop, step, clack, limit
TL = json.load(open(H + '/timeline.json')); D = TL['dur']; N = int(D * SR); END = 44.85; rng = np.random.default_rng(4); U = lambda d: np.arange(int(d * SR)) / SR; nz = lambda d: rng.standard_normal(int(d * SR)); rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-12))
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', H + '/out/sumber.mp4', '-t', str(END), '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float).copy(); x[-int(.12 * SR):] *= np.linspace(1, 0, int(.12 * SR))
f = SR // 24; r = np.array([rms(x[i:i + f]) for i in range(0, len(x), f)]); lo, hi = np.percentile(r, 12), np.percentile(r, 90); print('lantai %.1f dB, suara %.1f dB' % (20 * np.log10(lo), 20 * np.log10(hi))); q = np.clip((r - lo * 1.3) / (hi - lo * 1.3), 0, 1) ** .8
os.makedirs(H + '/out/film', exist_ok=True); json.dump({l[0]: [round(float(v), 2) for v in q[int(l[1] * 24):int(l[2] * 24)]] if l[1] < END else [0] for l in TL['lines']}, open(H + '/out/film/lips.json', 'w'))
x *= .12 / rms(x[np.abs(x) > .02]); fo = np.zeros((N, 2)); A = lambda y, t, v=1, p=0: add(fo, y, t, v, p)
boing = lambda f=180, d=.5, v=.25: np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * np.sin(2 * np.pi * 13 * U(d)) * np.exp(-U(d) / .2)) * (1 + .8 * U(d))) / SR) * np.exp(-U(d) / .16) * v
slide = lambda a, b, d, v=.1: np.sin(2 * np.pi * np.cumsum(np.geomspace(a, b, int(d * SR))) / SR) * np.minimum(1, U(d) / .02) * np.minimum(1, (d - U(d)) / .06) * v
tick = lambda v=.1: bp(nz(.03), 1800, 5200) * np.exp(-U(.03) / .004) * v * 3
A(thump(.7, 80), .1); A(slide(500, 240, .7, .07), 2.3); [A(tick(.05), 3.9 + i * .52) for i in range(13)]; A(whoosh(.3, .25), 13.65); [A(ding(.08), 13.85 + i * .09, 1, i * .2 - .4) for i in range(4)]; A(boing(240), 15.05)
for a, b in ((15.8, 20.5), (21.9, 23.3)): [A(tick(.04 + .03 * (i % 2)), a + i / 24, 1, .5) for i in range(int((b - a) * 24))]; [A(whoosh(.16, .1), a + i * .26, 1, (-.4, .4)[i % 2]) for i in range(int((b - a) / .26))]
A(boing(260, .35, .2), 20.52); [A(tick(.09), 23.5 + i * .22, 1, .4) for i in range(4)]; A(pop(.25), 24.55); A(pop(.35), 26.75); [A(thump(.35, 62), 26.95 + i * .7) for i in range(4)]; [A(step(.4), 37.05 + i * .35, 1, -.4 + i * .1) for i in range(5)]
A(slide(700, 1500, .28, .07), 38.72); A(boing(300, .4, .2), 38.74); A(whoosh(.35, .16), 43); A(whoosh(.35, .4), 44.9); A(slide(400, 1300, .3, .1), 44.92); A(ding(.13), 47.65); [A(pop(.35), t) for t in (49.75, 50.55)]
ev = []; P = lambda t, i, p, d, v, pan=0, g=.5: ev.append((t, i, p, d, v, pan, g)); K = [[36, 64, 67, 72], [41, 65, 69, 72], [43, 62, 67, 71]]
for t, c in [(47.65, K[1]), (48.65, K[2])]: [P(t + i * .11, 'marimba', p, 1.2, .6, .1, .7) for i, p in enumerate(c[1:])]
for i in range(8): c = K[(0, 0, 1, 2)[i // 2]]; t = 49.6 + i * .3; P(t, 'violins_pizz' if i % 2 else 'contrabass_pizz', c[1] if i % 2 else c[0], .3, .6, 0, .7); P(t, 'marimba', c[1 + i % 3] + 12, .25, .45, -.2, .45)
[P(52.05, 'marimba', p, .9, .7, 0, .6) for p in (48, 60, 64, 67, 72)]; P(52.05, 'contrabass_pizz', 36, .8, .8, 0, .9)
S.seed(3); mu = S.render(ev, dur=D + 2, master=False)[:N]; mu *= .12 * .75 / rms(mu[np.abs(mu).max(1) > .002]); mix = mu + fo * .75; mix[:len(x)] += x[:, None]
c = .12 * 10 ** (11 / 20); mix = np.stack([limit(mix[:, i] / c * .9, .9) for i in (0, 1)], 1); mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))[:, None]; sf.write(H + '/out/mix.wav', mix.astype(np.float32), SR)
json.dump([dict(t0=l[1], t1=l[2], text=l[3].replace('*', '').replace('|', ' ')) for l in TL['lines'] if l[3]], open(H + '/out/cues.json', 'w'), ensure_ascii=False)
