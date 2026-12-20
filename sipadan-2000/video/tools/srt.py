"""Sari kata: python3 tools/srt.py -> out/sipadan-2000.srt (dari timing.json dan vo/dur.json)"""
import json, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = json.load(open(os.path.join(HERE, 'timing.json'), encoding='utf-8')); D = json.load(open(os.path.join(HERE, 'vo', 'dur.json')))
N = json.load(open(os.path.join(HERE, 'narasi.json'), encoding='utf-8'))
ids = {}; [ids.setdefault(L['scene'], []).append(L['id']) for L in N['lines']]
f = lambda x: f"{int(x//3600):02}:{int(x%3600//60):02}:{int(x%60):02},{int(round(x%1*1000)):03}"
out, n, st = [], 0, 0
for k, d in enumerate(T['d']):
    for (t, txt), id_ in zip(T['cues'][k], ids[k]):
        n += 1; a = st + t; b = a + D[id_] + .3
        out.append(f"{n}\n{f(a)} --> {f(b)}\n{txt}\n")
    st += d
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
open(os.path.join(HERE, 'out', 'sipadan-2000.srt'), 'w', encoding='utf-8').write('\n'.join(out))
print(n, 'sari kata')
