"""Suara zikir dalam taman: air mengalir, burung, daun. Tiada alat muzik. Output: out/mix.wav"""
import json, os, sys, subprocess, numpy as np, soundfile as sf
sys.path.insert(0, os.environ['LIB']); H = os.path.dirname(os.path.abspath(__file__))
from core.audio.sfx import SR, bp, limit
from core.audio import sampler as S
D = json.load(open(H + '/data.json')); DUR = D['dur']; N = int(DUR * SR); rng = np.random.default_rng(7); tt = np.arange(N) / SR; rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-12))
vo = np.zeros((N, 2))
if D.get('asal'): # bacaan asal, dua pusingan penuh
    x, sr = sf.read(H + '/out/asal.wav', always_2d=True); assert sr == SR; x = x[int(5.36 * SR):int(27.86 * SR)].mean(1); x *= .13 / rms(x); f = int(.02 * SR); x[:f] *= np.linspace(0, 1, f); x[-f * 3:] *= np.linspace(1, 0, f * 3); a = int(D['mula'] * SR); vo[a:a + len(x)] += x[:, None]
for i in range(0 if D.get('asal') else 4):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{H}/out/tts/{i+1}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; x = np.frombuffer(r, np.float32).astype(float)
    on = np.where(np.abs(x) > .02 * np.abs(x).max())[0]; x = x[max(0, on[0] - 900):on[-1] + 5000]; x *= .12 / rms(x); print(i + 1, 'panjang %.2f' % (len(x) / SR))
    for t in (D['p1'][i], D['p2'][i]): a = int(t * SR); n = min(len(x), N - a); vo[a:a + n] += x[:n, None]
vo = S.room(vo, size=.8, mix=.08 if D.get('asal') else .24)[:N]
def bunyi(lo, hi, k): z = np.stack([bp(rng.standard_normal(N), lo, hi) for _ in (0, 1)], 1); return z / rms(z) * k
air = bunyi(500, 3200, .012) * (1 + .3 * np.sin(tt * 1.1) + .2 * np.sin(tt * 2.7 + 1))[:, None] + bunyi(180, 600, .008); fx = air
for _ in range(330): # titis air
    a = int(rng.uniform(0, DUR - .2) * SR); n = int(.06 * SR); q = np.arange(n) / SR; f = rng.uniform(500, 1500); fx[a:a + n] += (np.sin(2 * np.pi * (f * q + 2500 * q * q)) * np.exp(-q * 70) * rng.uniform(.002, .01))[:, None] * np.array([rng.uniform(.4, 1), rng.uniform(.4, 1)])
for t0 in [.7, 2.2, 6.9, 11.3, 16.6, 21.3, 22.2, 28.9, 32.5, 36.2, 37.6, 39.4, 41.0]: # burung
    f0 = rng.uniform(2700, 3900); pan = rng.uniform(.25, .75)
    for j in range(rng.integers(2, 5)):
        a = int((t0 + j * .17) * SR); n = int(.11 * SR); q = np.arange(n) / SR; fr = f0 + 700 * np.sin(q * 48 + j); s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * q / .11) ** 2 * .016
        if a + n < N: fx[a:a + n] += np.stack([s * (1 - pan), s * pan], 1)
daun = bunyi(2500, 8000, 1); env = sum(np.exp(-((tt - t - 1.5) / .9) ** 2) for t in D['p1']) + .8 * np.exp(-((tt - D['hadis']) / 1) ** 2); fx = fx + daun * (env * .007)[:, None]
m = vo + S.room(fx, size=.6, mix=.15)[:N]; m = np.stack([limit(m[:, i] * 1.6, .9) for i in (0, 1)], 1); m *= (np.clip(tt / .4, 0, 1) * np.clip((DUR - tt) / 1.4, 0, 1))[:, None]; sf.write(H + '/out/mix.wav', m.astype(np.float32), SR)
