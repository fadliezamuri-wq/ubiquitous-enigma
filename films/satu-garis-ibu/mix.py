"""Suara asal sahaja (out/asal.wav), dipotong pada 'potong'. Tajuk dan penutup memakai latar rakaman yang sama (jeda tanpa cakap). Output: out/mix.wav"""
import json, os, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(H + '/data.json')); x, sr = sf.read(H + '/out/asal.wav', always_2d=True); assert sr == 48000
S = lambda t: int(t * sr); m = np.zeros((S(D['dur']), 2)); A, P = D['A'], D['potong']
def letak(a, b, t, masuk, keluar, g=1):
    y = x[S(a):S(b)].copy() * g; i, o = S(masuk), S(keluar); y[:i] *= np.sin(np.linspace(0, np.pi / 2, i))[:, None]; y[-o:] *= np.cos(np.linspace(0, np.pi / 2, o))[:, None]; e = min(len(m), S(t) + len(y)); m[S(t):e] += y[:e - S(t)]
letak(0, P, A, .02, .12); letak(59.2, 63.2, 0, .8, .4); T = A + P - .12; letak(71.5, 77.6, T, .12, .8); letak(59.2, 64, T + 5.3, .8, 1.2 if T + 5.3 + 4.8 < D['dur'] else .8)
n = S(2); m[-n:] *= np.linspace(1, 0, n)[:, None]; m *= .1 / np.sqrt(np.mean(m ** 2)); p = np.abs(m).max(); m *= min(1, .95 / p); sf.write(H + '/out/mix.wav', m.astype(np.float32), sr)
