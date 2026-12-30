"""Bacaan asal sahaja (out/asal.wav), tanpa muzik atau bunyi tambahan. Output: out/mix.wav"""
import json, os, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(H + '/data.json')); x, sr = sf.read(H + '/out/asal.wav', always_2d=True); assert sr == 48000
x = x[:int(82.3 * sr)]; x = x * .12 / np.sqrt(np.mean(x ** 2)); f = int(.3 * sr); x[-f:] *= np.linspace(1, 0, f)[:, None]; m = np.zeros((int(D['dur'] * sr), 2)); a = int(D['mula'] * sr); m[a:a + len(x)] = x; p = np.abs(m).max(); m *= min(1, .95 / p); sf.write(H + '/out/mix.wav', m.astype(np.float32), sr)
