"""Suara asal sahaja: ayat pembuka daripada out/depan.wav disambung ke out/asal.wav pada titik bertindih yang tepat, dipotong sebelum kad penutup CapCut. Output: out/mix.wav"""
import json, os, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(H + '/data.json')); x, sr = sf.read(H + '/out/asal.wav', always_2d=True); d, s2 = sf.read(H + '/out/depan.wav', always_2d=True); assert sr == s2 == 48000
q = x[int(.4 * sr):int(3.4 * sr), 0]; w = d[:, 0]; n = len(w) + len(q); z = np.fft.irfft(np.fft.rfft(w, n) * np.conj(np.fft.rfft(q, n)), n)[:len(w) - len(q)]; i = int(z.argmax()); of = i - int(.4 * sr)   # sampel depan = sampel asal + of
s = w[i:i + len(q)]; g = float(np.dot(s, q) / np.dot(s, s)); print('ofset', of / sr, 'gandaan', round(g, 3), 'korelasi', round(z[i] / np.linalg.norm(q) / np.linalg.norm(s), 4))
J, F = int(D['sambung'] * sr), int(.04 * sr); a0 = of - round(D['mula'] * sr); k = np.linspace(0, 1, F)[:, None]
A = d[a0:of + J + F] * g; h = int(.24 * sr); A[:h] = 0; A[h:h + F] *= k; B = x[J:int(D['potong'] * sr)].copy(); A[-F:] = A[-F:] * (1 - k) + B[:F] * k; x = np.vstack([A, B[F:]])
f = int(.5 * sr); x[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None]; m = np.zeros((int((D['dur'] + D['mula']) * sr), 2)); m[:len(x)] = x; m *= .1 / np.sqrt(np.mean(x ** 2)); p = np.abs(m).max(); m *= min(1, .95 / p); sf.write(H + '/out/mix.wav', m.astype(np.float32), sr)
