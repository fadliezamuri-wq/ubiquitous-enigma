#!/usr/bin/env python3
"""Teks Al-Quran Rasm Uthmani (Mushaf Madinah) dan audio qari, terus dari sumber — jangan taip ayat sendiri.

  ayat.py 18:9            satu ayat
  ayat.py 18:23-24        julat ayat
  ayat.py 18:10 --kata    tunjuk perkataan bernombor (untuk memotong petikan di sempadan perkataan)
  ayat.py 18:10 --dari 6  petikan bermula perkataan ke-6 (indeks 0); --hingga N (eksklusif)
  ayat.py 18:9-11 --audio audio/bacaan [--qari ar.alafasy]   muat turun MP3 setiap ayat
  ayat.py 18:9 --json     keluaran JSON

Hos yang perlu dibenarkan: api.alquran.cloud (teks), cdn.islamic.network (audio).
"""
import argparse, json, os, subprocess, sys, urllib.request

API = 'https://api.alquran.cloud/v1'


def get(url):
    with urllib.request.urlopen(url, timeout=60) as r:
        return json.load(r)


def surah(n, edisi='quran-uthmani'):
    cache = f'/tmp/quran_{n}_{edisi}.json'
    if os.path.exists(cache):
        return json.load(open(cache))
    d = get(f'{API}/surah/{n}/{edisi}')['data']
    json.dump(d, open(cache, 'w'), ensure_ascii=False)
    return d


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('ref', help='surah:ayat atau surah:a-b')
    ap.add_argument('--kata', action='store_true')
    ap.add_argument('--dari', type=int, default=0)
    ap.add_argument('--hingga', type=int)
    ap.add_argument('--audio', help='folder untuk MP3')
    ap.add_argument('--qari', default='ar.alafasy', help='edisi audio alquran.cloud, cth ar.alafasy, ar.husary, ar.minshawi, ar.abdulbasitmurattal')
    ap.add_argument('--json', action='store_true')
    a = ap.parse_args()
    s, r = a.ref.split(':')
    lo, hi = (map(int, r.split('-')) if '-' in r else (int(r), int(r)))
    d = surah(int(s))
    out = []
    for x in d['ayahs']:
        n = x['numberInSurah']
        if not lo <= n <= hi:
            continue
        words = x['text'].split(' ')
        # Basmalah di depan ayat 1 (selain al-Fatihah dan at-Taubah) bukan sebahagian ayat dalam teks ini
        if n == 1 and int(s) not in (1, 9) and x['text'].startswith('بِسْمِ'):
            words = words[4:]
        text = ' '.join(words[a.dari:a.hingga])
        e = {'surah': int(s), 'ayat': n, 'global': x['number'], 'teks': text, 'rujukan': f"{d['englishName']} {s}:{n}"}
        if a.audio:
            os.makedirs(a.audio, exist_ok=True)
            f = os.path.join(a.audio, f'{int(s)}_{n:03d}.mp3')
            subprocess.run(['curl', '-sf', '-m', '90', '-o', f, f'https://cdn.islamic.network/quran/audio/128/{a.qari}/{x["number"]}.mp3'], check=True)
            e['audio'] = f
            e['qari'] = a.qari
        out.append(e)
        if not a.json:
            print(f"[{s}:{n}] {text}")
            if a.kata:
                print('   ' + '  '.join(f'{i}:{w}' for i, w in enumerate(words)))
            if a.audio:
                print('   audio →', e['audio'])
    if a.json:
        print(json.dumps(out, ensure_ascii=False, indent=1))
    if not out:
        sys.exit('Tiada ayat dijumpai untuk ' + a.ref)


if __name__ == '__main__':
    main()
