"""Masa setiap perkataan skrip → timing.js (sumber masa tunggal untuk gambar, sarikata dan campuran).
python tools/align.py <projek>
- Ada audio/vo_words.json (whisper): perkataan skrip dipadankan dengan perkataan whisper (difflib); yang tidak sepadan diinterpolasi.
- Tiada: masa anggaran (2.4 perkataan/s) supaya gambar boleh dibina sebelum rakaman tiba.
Sarikata dipecah ≤ 42 aksara, di tanda baca terdekat, teks ikut ejaan skrip."""
import json, os, re, sys, difflib
H = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
paras = [p.strip() for p in open(f'{H}/skrip.txt', encoding='utf-8').read().split('\n\n') if p.strip()]
toks = [p.split() for p in paras]
flat = [(pi, wi, w) for pi, ws in enumerate(toks) for wi, w in enumerate(ws)]
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower().replace('ﷺ', ''))
T = [None] * len(flat)
src = f'{H}/audio/vo_words.json'
if os.path.exists(src):
    ww = json.load(open(src)); A = [norm(f[2]) for f in flat]; B = [norm(w['w']) for w in ww]
    sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
    for a, b, n in sm.get_matching_blocks():
        for k in range(n): T[a + k] = [ww[b + k]['t0'], ww[b + k]['t1']]
    known = [i for i, t in enumerate(T) if t]
    for i in range(len(T)):   # fill gaps linearly between the nearest matched words
        if T[i]: continue
        lo = max([k for k in known if k < i], default=None); hi = min([k for k in known if k > i], default=None)
        a = T[lo][1] if lo is not None else 0.0; b = T[hi][0] if hi is not None else a + 1.5
        n = (hi if hi is not None else len(T)) - (lo if lo is not None else -1)
        k = i - (lo if lo is not None else -1); s = a + (b - a) * (k - .5) / n
        T[i] = [s, s + max(.12, (b - a) / n * .8)]
    print('matched', len(known), '/', len(T), 'words')
    DUR = T[-1][1] + 3.0; LEAD = 0.0
else:
    t = 1.2; PAUSE_BEFORE = {30: 2.0, 54: 1.5}
    for i, (pi, wi, w) in enumerate(flat):
        if wi == 0: t += PAUSE_BEFORE.get(pi, .9)
        d = .2 + .03 * len(w); T[i] = [round(t, 3), round(t + d, 3)]; t += d + .04
        if w[-1] in ',:;': t += .25
        if w[-1] in '.?!': t += .45
    DUR = t + 3.0
P = []
for pi, ws in enumerate(toks):
    idx = [i for i, f in enumerate(flat) if f[0] == pi]
    P.append(dict(t0=round(T[idx[0]][0], 3), t1=round(T[idx[-1]][1], 3), w=[[round(T[i][0], 3), round(T[i][1], 3)] for i in idx], words=ws))
# subtitle cues: ≤ 42 chars, break preferably after punctuation
CUES = []
for pi, p in enumerate(P):
    ws, i = p['words'], 0
    while i < len(ws):
        j, best = i, None
        while j < len(ws) and len(' '.join(ws[i:j + 1])) <= 42:
            if ws[j][-1] in ',.:;?!': best = j
            j += 1
        if j == len(ws): end = j - 1
        else: end = best if best is not None and len(' '.join(ws[i:best + 1])) >= 16 else j - 1
        CUES.append(dict(p=pi, i0=i, i1=end, text=' '.join(ws[i:end + 1]), t0=p['w'][i][0] - .08, t1=p['w'][end][1] + .25))
        i = end + 1
for k in range(len(CUES)):   # hold ≥ max(1.8, speech + .6) without overlapping the next cue
    c = CUES[k]; nxt = CUES[k + 1]['t0'] - .04 if k + 1 < len(CUES) else DUR
    c['t1'] = round(min(max(c['t1'], c['t0'] + 1.8, c['t0'] + (c['t1'] - c['t0']) + .35), nxt), 3); c['t0'] = round(c['t0'], 3)
open(f'{H}/timing.js', 'w', encoding='utf-8').write('window.TM = ' + json.dumps(dict(DUR=round(DUR, 2), P=P, CUES=CUES), ensure_ascii=False) + ';\n')
print('DUR', round(DUR, 1), 's', len(CUES), 'cues', 'longest', max(len(c['text']) for c in CUES))
