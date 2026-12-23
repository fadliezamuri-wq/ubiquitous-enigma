"""Rakaman sendiri (out/rakaman.wav) -> out/suara/<id>.wav: buang desis, potong ikut baris. Nada dan kelajuan tidak diubah."""
import json, os, numpy as np, soundfile as sf
from scipy.signal import stft, istft, butter, sosfiltfilt
from scipy.ndimage import uniform_filter
H = os.path.dirname(os.path.abspath(__file__)); x, sr = sf.read(H + '/out/rakaman.wav'); os.makedirs(H + '/out/suara', exist_ok=True)
x = sosfiltfilt(butter(4, 85, 'high', fs=sr, output='sos'), x)
f, t, Z = stft(x, sr, nperseg=2048, noverlap=1536); P = np.abs(Z) ** 2
fr = 10 * np.log10(P.sum(0) + 1e-14); q = fr < np.percentile(fr[(t > .3) & (t < t[-1] - .3)], 12); N = P[:, q].mean(1, keepdims=True)
G = np.maximum(1 - 0.9 * N / (uniform_filter(P, (3, 5)) + 1e-14), 0) ** .5; G = np.maximum(uniform_filter(G, (3, 3)), 10 ** (-9 / 20)); _, y = istft(Z * G, sr, nperseg=2048, noverlap=1536); y = y[:len(x)]
# titik potong (saat dalam rakaman) dipilih pada senyap sebenar; bunyi telefon tersentuh pada 53.5-54.0 dan selepas 55.2 ditinggalkan
S = {}
for id, a, b in json.load(open(H + '/voice/baris.json')):
    v = y[int(a * sr):int(b * sr)].copy(); n, m = int(.04 * sr), int(.1 * sr); v[:n] *= np.linspace(0, 1, n); v[-m:] *= np.linspace(1, 0, m); S[id] = v
# senyap selepas "Ya Allah" yang pertama dipendekkan kepada 0.38 s supaya kekal dalam babak pertama
S['d1'] = np.concatenate([S.pop('d1a'), np.zeros(int(.38 * sr)), S.pop('d1b')])
for id, v in S.items(): sf.write(f'{H}/out/suara/{id}.wav', v, sr)
g = lambda v: 20 * np.log10(np.sqrt(np.mean(v[np.repeat(q, 512)[:len(v)]] ** 2)) + 1e-9); print('desis %.1f -> %.1f dB' % (g(x), g(y)), {k: round(len(v) / sr, 2) for k, v in S.items()})
