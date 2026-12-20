#!/usr/bin/env python3
"""Cari dan baca artikel rasmi Pejabat Mufti Wilayah Persekutuan (muftiwp.gov.my).

  mufti.py cari "ashabul kahfi"            senarai artikel (siri, tajuk, URL) yang tajuknya sepadan
  mufti.py cari "dajjal" --semua           semua pautan artikel yang dipulangkan carian, tanpa tapis tajuk
  mufti.py baca <URL> [--grep kahf] [-C 2]  teks artikel (badan sahaja); --grep tunjuk baris sepadan dengan konteks

Carian laman ini bising (ia turut memulangkan pautan menu dan artikel popular), jadi `cari` menapis
pautan yang slugnya mengandungi sekurang-kurangnya satu kata kunci. Hos: muftiwp.gov.my.
"""
import argparse, html, re, sys, urllib.parse, urllib.request

BASE = 'https://muftiwp.gov.my'


def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (semakan-rujukan)'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode('utf-8', 'ignore')


def body(page):
    m = re.search(r'itemprop="articleBody"(.*?)(<div class="article-footer|<ul class="pager)', page, re.S)
    b = m.group(1) if m else page
    t = re.sub(r'<script.*?</script>|<style.*?</style>', '', b, flags=re.S)
    t = re.sub(r'<br\s*/?>|</p>|</h\d>|</li>', '\n', t)
    t = html.unescape(re.sub(r'<[^>]+>', '', t))
    t = re.sub(r'[ \t]+', ' ', t)
    lines = [l.strip() for l in t.split('\n') if l.strip()]
    # buang menu laman yang kadang-kadang terlekat di awal/akhir
    lines = [l for l in lines if not l.startswith(('Utama Info Korporat', 'Bayan LinnasIrsyad', 'Sistem e-Fatwa', 'Pilihan Bahasa', '>> [PAID]'))]
    return '\n'.join(lines)


def cari(q, semua=False):
    page = fetch(f'{BASE}/ms/carian?q=' + urllib.parse.quote_plus(q))
    links = sorted(set(re.findall(r'href="(/ms/artikel/[a-z-]+/\d+-[^"]+)"', page)))
    keys = [k for k in re.split(r'\W+', q.lower()) if len(k) > 2]
    for l in links:
        slug = l.rsplit('/', 1)[1]
        if semua or any(k in slug for k in keys):
            print(BASE + l)


def main():
    ap = argparse.ArgumentParser()
    sp = ap.add_subparsers(dest='cmd', required=True)
    c = sp.add_parser('cari'); c.add_argument('q'); c.add_argument('--semua', action='store_true')
    b = sp.add_parser('baca'); b.add_argument('url'); b.add_argument('--grep'); b.add_argument('-C', type=int, default=2)
    a = ap.parse_args()
    if a.cmd == 'cari':
        cari(a.q, a.semua)
    else:
        t = body(fetch(a.url)).split('\n')
        if not a.grep:
            print('\n'.join(t)); return
        rx = re.compile(a.grep, re.I)
        hits = [i for i, l in enumerate(t) if rx.search(l)]
        shown = set()
        for i in hits:
            for j in range(max(0, i - a.C), min(len(t), i + a.C + 1)):
                if j not in shown:
                    print(f'{j:4d}: {t[j]}'); shown.add(j)
            print('  ---')
        if not hits:
            sys.exit('Tiada padanan untuk ' + a.grep)


if __name__ == '__main__':
    main()
