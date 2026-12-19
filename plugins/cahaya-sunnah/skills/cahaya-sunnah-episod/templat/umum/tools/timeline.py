"""Potong VO kepada baris di titik paling senyap, susun semua baris (VO + dialog) pada garis masa filem,
tulis audio/lines/*.wav dan timeline.js (satu-satunya sumber masa untuk gambar, sarikata dan campuran).
Konfigurasi: episode.json di folder projek:
  {"vo_lines": {"V1": "Dua", "V2": "Pagi", ...},          # perkataan pertama (ejaan whisper) setiap baris VO, ikut turutan
   "dialog":   {"DLG1": "audio/dlg1.wav", ...},            # baris dialog, satu fail setiap satu
   "order":    [["V1", 0.4], ["V2", 0.55], ["DLG1", 0.45], ...],   # [id, jeda sebelum baris] — inilah pengarahan
   "end_pad":  2.6}
Guna: python tools/timeline.py <projek>"""
import json, sys, os
import numpy as np, soundfile as sf
H = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__)) + '/..')
C = json.load(open(f'{H}/episode.json'))
vo, sr = sf.read(f'{H}/audio/vo.wav')
if vo.ndim > 1: vo = vo.mean(1)
words = json.load(open(f'{H}/audio/vo_words.json'))
starts = C['vo_lines']; names = list(starts); idx, k = {}, 0
for name, w in starts.items():
    while not words[k]['w'].startswith(w):   # ikut huruf besar/kecil: 'Niat' baris baru ≠ 'niat.' dalam ayat
        k += 1
        if k >= len(words): sys.exit(f'timeline: perkataan "{w}" untuk {name} tiada dalam vo_words.json')
    idx[name] = k; k += 1
def quiet(a, b):   # pusat 120 ms paling senyap antara a dan b saat
    s = vo[int(a*sr):int(b*sr)]; n = int(.12*sr); e = np.convolve(s**2, np.ones(n)/n, 'valid')
    return a + (np.argmin(e) + n/2)/sr
cuts = [0.0]
for i in range(1, len(names)):
    cuts.append(quiet(words[idx[names[i]] - 1]['t0'] + .25, words[idx[names[i]]]['t0'] + .25))
cuts.append(len(vo)/sr)
os.makedirs(f'{H}/audio/lines', exist_ok=True)
def trim(x, thr=.004):
    m = np.where(np.abs(x) > thr)[0]
    return (m[0], m[-1]) if len(m) else (0, len(x))
LINES = {}
for i, nm in enumerate(names):
    a, b = int(cuts[i]*sr), int(cuts[i+1]*sr); x = vo[a:b]; s, e = trim(x)
    s = max(0, s - int(.04*sr)); e = min(len(x), e + int(.12*sr)); x = x[s:e]
    sf.write(f'{H}/audio/lines/{nm}.wav', x, sr); off = (a + s)/sr
    ws = [dict(w=w['w'], t0=round(w['t0']-off, 2), t1=round(w['t1']-off, 2)) for w in words if cuts[i] <= w['t0'] < cuts[i+1]]
    LINES[nm] = dict(dur=round(len(x)/sr, 2), words=ws)
for d, f in C.get('dialog', {}).items():
    x, r = sf.read(f'{H}/{f}')
    if x.ndim > 1: x = x.mean(1)
    if r != sr: sys.exit(f'timeline: {f} ialah {r} Hz, VO {sr} Hz — tukar dengan ffmpeg -ar {sr} dahulu')
    s, e = trim(x); x = x[max(0, s-int(.04*r)):e+int(.12*r)]
    sf.write(f'{H}/audio/lines/{d}.wav', x, r); LINES[d] = dict(dur=round(len(x)/r, 2), words=[])
    hop = r // 30; en = np.array([np.sqrt(np.mean(x[i:i+hop]**2)) for i in range(0, len(x), hop)])
    LINES[d]['env'] = [round(float(v), 3) for v in np.clip(en / (np.percentile(en, 95) + 1e-9), 0, 1)]   # gerak mulut 30 Hz
t, PLACE = 0, []
for nm, gap in C['order']:
    t += gap; PLACE.append(dict(id=nm, t=round(t, 2), dur=LINES[nm]['dur'])); t += LINES[nm]['dur']
DUR = round(t + C.get('end_pad', 2.6), 2)
open(f'{H}/timeline.js', 'w').write('window.TL = ' + json.dumps(dict(DUR=DUR, PLACE=PLACE, LINES=LINES), ensure_ascii=False) + ';\n')
for p in PLACE: print(p['id'], p['t'], p['dur'], ' '.join(w['w'] for w in LINES[p['id']]['words'])[:70])
print('DUR', DUR)
