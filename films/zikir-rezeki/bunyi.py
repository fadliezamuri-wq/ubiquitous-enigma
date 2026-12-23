"""Bacaan asal (0-15.42 s, sebelum bunyi logo) dua kali + ombak perlahan. Output: out/mix.wav, out/cues.json"""
import json, os, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.environ['LIB']); H = os.path.dirname(os.path.abspath(__file__))
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, limit
D = json.load(open(H + '/data.json')); DUR = D['dur']; N = int(DUR * SR); tt = np.arange(N) / SR; rng = np.random.default_rng(3); rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-12))
x, sr = sf.read(H + '/out/asal.wav'); assert sr == SR; x = x[:int(15.42 * SR)].copy(); n, m = int(.03 * SR), int(.14 * SR); x[:n] *= np.linspace(0, 1, n)[:, None]; x[-m:] *= np.linspace(1, 0, m)[:, None]; x *= .16 / rms(x)
vo = np.zeros((N, 2)); cues = []
for p, a in enumerate(D['mula']):
    i = int(a * SR); vo[i:i + len(x)] += x
    for b in D['baris']: cues.append(dict(t0=a + b['a'], t1=a + min(b['b'], 15.4), text=b['rumi'] if p else b['erti'].replace('*', '').replace('|', ' ')))
json.dump(cues, open(H + '/out/cues.json', 'w'), ensure_ascii=False)
w = np.stack([lp(rng.standard_normal(N), 900) + .35 * bp(rng.standard_normal(N), 900, 4500) for _ in (0, 1)], 1); w /= rms(w); sw = .45 + .55 * np.sin(np.pi * tt / 4.6) ** 2; lv = np.interp(tt, [0, .5, 1.6, 2.4, 32.6, 33.6, 35.2, DUR], [0, 1, .9, .3, .3, 1, .9, 0]); w *= (sw * lv * .03)[:, None]
mix = S.room(vo, size=.7, mix=.08)[:N] + w; k = np.abs(vo).max(1) > .01; print('bacaan lawan ombak %.1f dB' % (20 * np.log10(rms(vo[k]) / rms(w[k])))); mix = np.stack([limit(mix[:, i] * 1.15, .9) for i in (0, 1)], 1); sf.write(H + '/out/mix.wav', mix.astype(np.float32), SR)
