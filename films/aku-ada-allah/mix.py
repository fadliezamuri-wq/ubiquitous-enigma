"""Suara asal sahaja (out/asal.wav), dipotong sebelum kad penutup CapCut/TikTok. Output: out/mix.wav"""
import json, os, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(H + '/data.json')); x, sr = sf.read(H + '/out/asal.wav', always_2d=True); assert sr == 48000
x = x[:int(D['potong'] * sr)].copy(); f = int(.5 * sr); x[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None]; m = np.zeros((int(D['dur'] * sr), 2)); m[:len(x)] = x; m *= .1 / np.sqrt(np.mean(x ** 2)); p = np.abs(m).max(); m *= min(1, .95 / p); sf.write(H + '/out/mix.wav', m.astype(np.float32), sr)
