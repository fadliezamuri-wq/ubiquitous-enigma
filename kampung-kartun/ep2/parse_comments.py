"""Tukar komen yang ditampal kepada data Episod 2.
Guna: python3 parse_comments.py komen_tiktok.txt TikTok data/tiktok.json
Format setiap baris:  username: komen   (atau  username | komen)
Peraturan: 1 akaun = 1 haiwan (komen sah pertama diambil). Komen tanpa haiwan+nama diabaikan.
"""
import json, re, sys
ANIMALS = sorted("""anak ayam|ayam belanda|burung hantu|burung kakak tua|kuda belang|kuda laut|orang utan|ikan lumba-lumba|ikan paus|kura-kura|biri-biri|rama-rama|labah-labah|
kucing|kambing|itik|ayam|arnab|harimau|lembu|kerbau|zirafah|buaya|naga|sotong|dinosaur|gajah|kuda|singa|monyet|beruang|anjing|burung|ikan|katak|ular|panda|rusa|kancil|
penguin|penyu|unta|angsa|helang|merak|tupai|tikus|hamster|landak|kelawar|lebah|siput|ketam|udang|paus|jerung|dolfin|badak|kanggaru|koala|serigala|musang|rubah|memerang|
gorila|flamingo|kalkun|unicorn|semut|kumbang|cicak|biawak|iguana|angsa""".replace('\n','').split('|'), key=len, reverse=True)
ALIAS = {'kuceng':'kucing','cat':'kucing','goat':'kambing','duck':'itik','chicken':'ayam','rabbit':'arnab','tiger':'harimau','cow':'lembu','ayam itik':'itik',
         'anak ayam':'anak ayam','dino':'dinosaur','monkey':'monyet','dog':'anjing','bird':'burung','fish':'ikan','frog':'katak','snake':'ular','horse':'kuda','lion':'singa','elephant':'gajah'}
def parse(line):
    m = re.match(r'\s*@?([^:|]+?)\s*[:|]\s*(.+)', line)
    if not m: return None
    user, text = m.group(1).strip(), m.group(2).strip()
    low = re.sub(r'[^\w\s-]', ' ', text.lower())
    for k in list(ALIAS) + ANIMALS:
        mm = re.search(r'(?<!\w)' + re.escape(k) + r'(?!\w)', low)
        if mm:
            animal = ALIAS.get(k, k)
            rest = (low[:mm.start()] + ' ' + low[mm.end():])
            rest = re.sub(r'\b(nama|namanya|dia|saya|aku|nak|-|\+)\b', ' ', rest)
            name = ' '.join(rest.split()[:3]).strip().title()
            if not name: return None
            return {'user': user, 'animal': animal, 'name': name}
    return None
if __name__ == '__main__':
    src, platform, out = sys.argv[1:4]
    seen, entries, skipped = set(), [], []
    for line in open(src, encoding='utf-8'):
        if not line.strip(): continue
        e = parse(line)
        if not e: skipped.append(line.strip()); continue
        if e['user'].lower() in seen: continue
        seen.add(e['user'].lower()); entries.append(e)
    json.dump({'platform': platform, 'entries': entries}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'{len(entries)} penyertaan sah -> {out}; {len(skipped)} diabaikan')
    for s in skipped[:20]: print('  abaikan:', s)
