"""Cut VO into lines at the quietest point between them, place every line on the film timeline,
write audio/lines/*.wav and timeline.js (the single source of truth for picture, subtitles and mix)."""
import json, numpy as np, soundfile as sf, os
H = os.path.dirname(os.path.abspath(__file__)) + '/..'
vo, sr = sf.read(f'{H}/audio/vo.wav'); words = json.load(open(f'{H}/audio/vo_words.json'))
# first word index of each VO line (whisper words, in order)
starts = {'V1': 'Dua', 'V2': 'Pagi', 'V3': 'Aiman', 'V4': 'Di', 'V5': 'Rasulullah', 'V6': 'Niat', 'V7': 'Semoga'}
idx, k = {}, 0
for name, w in starts.items():
    while not words[k]['w'].startswith(w): k += 1
    idx[name] = k; k += 1
names = list(starts)
def quiet(a, b):  # centre of the quietest 120 ms between a and b seconds
    s = vo[int(a*sr):int(b*sr)]; n = int(.12*sr); e = np.convolve(s**2, np.ones(n)/n, 'valid')
    return a + (np.argmin(e) + n/2)/sr
cuts = [0.0]
for i in range(1, len(names)):
    prev_last = words[idx[names[i]] - 1]; nxt = words[idx[names[i]]]
    cuts.append(quiet(prev_last['t0'] + .25, nxt['t0'] + .25))
cuts.append(len(vo)/sr)
os.makedirs(f'{H}/audio/lines', exist_ok=True)
def trim(x, thr=.004):
    m = np.where(np.abs(x) > thr)[0]
    return (m[0], m[-1]) if len(m) else (0, len(x))
LINES = {}
for i, nm in enumerate(names):
    a, b = int(cuts[i]*sr), int(cuts[i+1]*sr); x = vo[a:b]; s, e = trim(x)
    s = max(0, s - int(.04*sr)); e = min(len(x), e + int(.12*sr)); x = x[s:e]
    sf.write(f'{H}/audio/lines/{nm}.wav', x, sr)
    off = (a + s)/sr
    ws = [dict(w=w['w'], t0=round(w['t0']-off, 2), t1=round(w['t1']-off, 2)) for w in words if cuts[i] <= w['t0'] < cuts[i+1]]
    LINES[nm] = dict(dur=round(len(x)/sr, 2), words=ws)
for d in ['dlg1', 'dlg2', 'dlg3']:
    x, r = sf.read(f'{H}/audio/{d}.wav'); s, e = trim(x); x = x[max(0, s-int(.04*r)):e+int(.12*r)]
    sf.write(f'{H}/audio/lines/{d.upper()}.wav', x, r); LINES[d.upper()] = dict(dur=round(len(x)/r, 2), words=[])
# placement on the film (seconds). gaps are the directing: breath before the dialogue, a real silence before the hadith
order = [('V1', .4), ('V2', .55), ('DLG1', .45), ('V3', .35), ('V4', .45), ('DLG2', .5), ('DLG3', .45), ('V5', 2.7), ('V6', .9), ('V7', .6)]
t, PLACE = 0, []
for nm, gap in order:
    t += gap; PLACE.append(dict(id=nm, t=round(t, 2), dur=LINES[nm]['dur'])); t += LINES[nm]['dur']
DUR = round(t + 2.6, 2)
# mouth envelopes at 30 Hz for the dialogue lines (lip sync)
for d in ['DLG1', 'DLG2', 'DLG3']:
    x, r = sf.read(f'{H}/audio/lines/{d}.wav'); hop = r // 30
    e = np.array([np.sqrt(np.mean(x[i:i+hop]**2)) for i in range(0, len(x), hop)])
    LINES[d]['env'] = [round(float(v), 3) for v in np.clip(e / (np.percentile(e, 95) + 1e-9), 0, 1)]
out = dict(DUR=DUR, PLACE=PLACE, LINES=LINES)
open(f'{H}/timeline.js', 'w').write('window.TL = ' + json.dumps(out, ensure_ascii=False) + ';\n')
for p in PLACE: print(p['id'], p['t'], p['dur'], ' '.join(w['w'] for w in LINES[p['id']]['words'])[:70])
print('DUR', DUR)
