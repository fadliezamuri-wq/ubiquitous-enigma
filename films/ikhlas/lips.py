"""Bukaan mulut daripada suara: RMS 24 Hz bagi setiap baris → lips.json"""
import json, os, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); o = {}
for l in json.load(open(H + '/voice/lines.json')):
    x, sr = sf.read(f"{H}/out/voice/{l['id']}.wav"); n = sr // 24; r = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x), n)]); o[l['id']] = [round(float(v), 2) for v in np.clip(r / np.percentile(r, 92), 0, 1) ** .8]
json.dump(o, open(H + '/lips.json', 'w'))
