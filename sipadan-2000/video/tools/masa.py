"""Masa: python3 tools/masa.py -> timing.json (panjang babak + isyarat sari kata ikut suara) dan out/vo.wav (trek suara penuh)
Setiap baris mula pada masa asalnya dalam babak, atau 0.35 s selepas baris sebelumnya tamat (yang mana lebih lewat).
Babak dipanjangkan jika suara melepasi hujungnya (1.6 s ruang selepas baris terakhir)."""
import json, os, subprocess
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N = json.load(open(os.path.join(HERE, 'narasi.json'), encoding='utf-8'))
DUR = json.load(open(os.path.join(HERE, 'vo', 'dur.json')))
GAP, TAIL = .35, 1.6
d = list(N['d']); cues = [[] for _ in d]; place = []; ends = [0.0] * len(d)
for L in N['lines']:
    k = L['scene']; st = max(L['t'], ends[k] + GAP if cues[k] else L['t'])
    cues[k].append([round(st, 2), L['text']]); ends[k] = st + DUR[L['id']]; place.append((k, st, L['id']))
for k in range(len(d)): d[k] = round(max(d[k], ends[k] + TAIL), 2)
ST = [sum(d[:k]) for k in range(len(d))]
json.dump({'d': d, 'cues': cues}, open(os.path.join(HERE, 'timing.json'), 'w'), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
ins, fl = [], []
for i, (k, st, id_) in enumerate(place):
    ins += ['-i', os.path.join(HERE, 'vo', id_ + '.wav')]; ms = int((ST[k] + st) * 1000)
    fl.append(f'[{i}]adelay={ms}:all=1[a{i}]')
total = sum(d)
f = ';'.join(fl) + ';' + ''.join(f'[a{i}]' for i in range(len(place))) + f'amix=inputs={len(place)}:normalize=0,apad=whole_dur={total}[o]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *ins, '-filter_complex', f, '-map', '[o]', '-ar', '48000', '-ac', '1', '-t', str(total), os.path.join(HERE, 'out', 'vo.wav')], check=True)
for k in range(len(d)): print(f'babak {k+1}: {N["d"][k]} -> {d[k]} s')
print('jumlah', round(total, 2), 's')
