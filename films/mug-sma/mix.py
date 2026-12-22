"""Suara + bunyi kesan + skor asal gaya 60-an, 120 bpm. Input: timeline.json, events.json, out/voice/*.wav. Output: out/mix.wav, mug-sma.srt sumber (out/cues.json)."""
import json, os, sys
import numpy as np, soundfile as sf, soxr
LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, whoosh, thump, ding, pop
H = os.path.dirname(os.path.abspath(__file__)); J = lambda f: json.load(open(os.path.join(H, f)))
TL, EV = J('timeline.json'), J('events.json')['ev']; DUR = float(TL['dur']); N = int(DUR * SR); tt = np.arange(N) / SR
rng = np.random.default_rng(5); nz = lambda d: rng.standard_normal(int(round(d * SR)))
rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-12)); db = lambda x: 20 * np.log10(x)
def smooth(x, s): k = int(s * SR); return np.convolve(x, np.ones(k) / k, 'same')
def env(n, a, r): return np.minimum(1, np.arange(n) / max(1, a * SR)) * np.minimum(1, (n - np.arange(n)) / max(1, r * SR))
# suara: setiap baris disamakan kuatnya
vo = np.zeros(N); vm = np.zeros(N); cues = []
for l in TL['lines']:
    x, sr = sf.read(f"{H}/out/voice/{l['id']}.wav"); x = hp(soxr.resample(x, sr, SR), 90); x = compress(x / np.abs(x).max() * .9, thr=.2, ratio=3.2, att=.003, rel=.12)
    x *= .12 / rms(x[np.abs(x) > .02]); i = int(l['t'] * SR); vo[i:i + len(x)] += x[:N - i]; vm[i:i + len(x)] = 1
    end = l['t'] + len(x) / SR; print(l['id'], l['t'], round(end, 2), 'sari kata hingga', l['c1']); assert l['c1'] >= min(end + .05, DUR); cues.append(dict(t0=l['t'], t1=l['c1'], text=l['text']))
json.dump(cues, open(f'{H}/out/cues.json', 'w'), ensure_ascii=False)
duck = smooth(np.maximum(vm, np.roll(vm, int(.12 * SR))), .16)
# bunyi kesan
fo = np.zeros((N, 2))
def stamp(v): o = np.zeros(int(.35 * SR)); a = thump(1, 92); o[:len(a)] += a[:len(o)] * .55; b = hp(nz(.06), 900) * np.exp(-np.arange(int(.06 * SR)) / SR / .012) * .35; o[:len(b)] += b; return o * v
for e in EV:
    t, k = e['t'], e['type']; d = e.get('d', .5)
    if k == 'slam': add(fo, stamp(1.15), t)
    elif k == 'stamp': add(fo, stamp(.6), t, 1, .15)
    elif k == 'pop': add(fo, pop(.35), t)
    elif k == 'ding': add(fo, hp(ding(.1), 1500), t, 1, .3)
    elif k == 'move': add(fo, lp(whoosh(d, 1), 2600) * .17, t)
    elif k == 'flip': add(fo, bp(nz(.12), 1500, 7000) * env(int(.12 * SR), .01, .1) * .4, t); add(fo, whoosh(.3, .15), t)
    elif k == 'pour':      # tuangan: desir + gelembung yang makin tinggi bila mug penuh
        add(fo, bp(nz(d), 500, 3500) * env(int(d * SR), .08, .25) * .11, t)
        for i in range(34):
            q = i / 34; n = int(.06 * SR); f = 320 + 620 * q + 160 * rng.random(); u = np.arange(n) / SR
            add(fo, np.sin(2 * np.pi * (f * u + 1800 * u * u)) * np.exp(-u / .016) * .2, t + q * d + rng.random() * .03, 1, rng.random() * .6 - .3)
    elif k == 'splash': add(fo, bp(nz(1.0), 350, 5500) * np.exp(-np.arange(SR) / SR / .28) * .4, t)
    elif k == 'sea': n = int(d * SR); u = np.arange(n) / SR; add(fo, bp(nz(d), 200, 2400) * env(n, .9, 1.4) * (.55 + .45 * np.sin(2 * np.pi * u * .5 - 1)) * .16, t)
    elif k == 'horn':      # hon kapal, dua nada
        n = int(1.1 * SR); u = np.arange(n) / SR; add(fo, lp(sum(np.sign(np.sin(2 * np.pi * f * u)) for f in (147, 185)), 700) * env(n, .06, .3) * .1, t, 1, -.3)
# skor: (akar, kord) bagi setiap bar 2 s
B = .5; ch = dict(C=(36, [60, 64, 67, 69]), A=(33, [57, 60, 64, 67]), F=(41, [57, 60, 65, 69]), G=(43, [59, 62, 65, 67]), D=(38, [57, 60, 62, 65]))
ev = []; P = lambda t, i, p, d, v, pan=0, g=.5: ev.append((t, i, p, d, v, pan, g))
prog = 'A A C F C D G C F G C A G C'.split(); LICK = [0, 2, 3, 2, 1, 3, 2, 0]
for bar in range(14):
    t0 = bar * 2.0; root, c = ch[prog[bar]]; sec = 'kosong' if bar < 2 else 'pour' if bar in (5, 6) else 'full'
    for b in range(4):
        t = t0 + b * B
        if 3.45 <= t < 4 or 12.4 <= t < 13.9 or t >= 27.9: continue            # dua senyap, dan ekor penamat
        if sec == 'full' or b % 2 == 0: P(t, 'jazz_bass', root + (0, 7, 12, 7)[b] - (12 if root > 40 else 0) , .45, .68, 0, .85)
        P(t, 'shaker', None, .2, .32, .35, .4); P(t + .25, 'shaker', None, .2, .22, .35, .35)
        if b in (1, 3): P(t + .25, 'conga', None, .3, .42, -.35, .5)
        if sec != 'kosong':
            if b in (1, 3): P(t, 'claps', None, .3, .5, .1, .42)
            P(t + .25, 'vibraphone', c[b % 4], .6, .4, .25, .5)
        if sec == 'full':
            for h in (0, 1): P(t + h * .25, 'marimba', c[LICK[b * 2 + h]] + 12, .3, .42, .2, .45)
for t, c in [(4, [60, 64, 67, 72]), (18, [60, 64, 67]), (18.5, [62, 65, 69]), (19, [64, 67, 72]), (19.5, [65, 69, 74]), (22, [60, 64, 67, 72, 76]), (23.9, [67, 71, 74])]:
    for p in c: P(t, 'trumpet_stac', p, .35, .75, -.1, .5)
for i, p in enumerate([67, 72, 76, 79, 76, 72, 74, 76]): P(14.5 + i * .375, 'trumpet_mute', p, .34, .5, -.2, .38)   # motif belayar
for i, p in enumerate([48, 55, 60, 64, 67, 72, 76]): P(28 + i * .02, 'vibraphone', p + (12 if p < 53 else 0), 1.2, .6, -.3 + i * .1, .6)
P(28, 'jazz_bass', 36, 1.0, .8, 0, .9); P(28, 'claps', 'group', .4, .8, 0, .6)
for p in (60, 64, 67, 72): P(28, 'trumpet_stac', p, .4, .8, 0, .5)
S.seed(11); mu = S.room(S.render(ev, dur=DUR + 3, master=False)[:N], size=.3, mix=.14)
mu -= .35 * np.stack([bp(mu[:, c], 300, 4000) * duck for c in (0, 1)], 1); mu *= (1 - .4 * duck)[:, None]; fo *= (1 - .4 * duck)[:, None]
sp = vm > 0; mu *= rms(vo[sp]) * 10 ** (-9 / 20) / rms(mu[sp].mean(1)); fo *= .75 * .12 / .12
mix = mu + fo + vo[:, None]; print('suara vs muzik %.1f dB, vs kesan %.1f dB' % (db(rms(vo[sp]) / rms(mu[sp].mean(1))), db(rms(vo[sp]) / rms(fo[sp].mean(1)))))
mix = np.stack([compress(mix[:, c], thr=.3, ratio=2.5) for c in (0, 1)], 1); ceil = rms(mix.mean(1)) * 10 ** (11 / 20)
mix = np.stack([limit(mix[:, c] / ceil * .9, .9) * ceil / .9 for c in (0, 1)], 1); mix *= np.clip((DUR - tt) / .35, 0, 1)[:, None]
sf.write(f'{H}/out/mix.wav', mix.astype(np.float32), SR)
cr = S.credits(['jazz_bass', 'vibraphone', 'marimba', 'trumpet_mute', 'trumpet_stac', 'shaker', 'conga', 'claps']); open(f'{H}/out/instrumen.txt', 'w').write(cr if isinstance(cr, str) else '\n'.join(cr))
