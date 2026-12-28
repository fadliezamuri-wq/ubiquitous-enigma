---
name: kampung-kita
description: Buat video kartun siri "Kampung Kita" (penonton komen HAIWAN + NAMA, haiwan mereka masuk kampung). Guna bila pengguna minta video update / Episod 2 / episod seterusnya daripada komen TikTok, Facebook, YouTube, Threads atau Instagram, hantar tangkap layar komen, minta tambah haiwan khas (cth "kucing juling"), atau minta kapsyen posting untuk siri ini.
---

# Kampung Kita — video daripada komen penonton

Siri video kartun menegak (1080×1920, 30fps) dalam Bahasa Melayu santai. Penonton komen
**HAIWAN + NAMA**; setiap haiwan "masuk" kampung dalam video seterusnya dengan nama dan @akaun mereka.
Semua seni dilukis dengan kod kanvas (asli). Balas pengguna dalam Bahasa Melayu santai.

## Peraturan siri (jangan ubah tanpa pengguna minta)
- 1 akaun = 1 haiwan (ambil komen sah pertama). Haiwan apa pun boleh — tiada had senarai.
- Tarikh tutup semasa: **Ahad 27 Disember, 9 malam** (tanya pengguna jika sudah lepas).
- Satu video **berasingan untuk setiap platform** (penonton nampak nama sendiri).
- Jangan tiru karya/akaun lain. Jangan lukis logo jenama sebenar: buat versi asli
  (cth kucing Milo = baju hijau + tulisan "MILO" huruf sendiri + cawan hijau), dan terangkan kenapa.

## Fail (semua di `kampung-kartun/`)
- `scene.html` + `render.cjs` — video Episod 1 (dunia, haiwan, `DRAW` map). Ubah lukisan haiwan asas di sini.
- `ep2/ep2_part.js` — babak Episod 2 / update: perarakan, kad @akaun, mod `update`, haiwan khas
  (`catJuling`, `catMilo`), peta `DRAWN` (nama haiwan → lukisan) & `EMOJI` (haiwan lain → emoji).
- `ep2/build.py` — gabung dunia dari `scene.html` + `ep2_part.js` jadi `ep2/scene2.html` (dipanggil automatik).
- `ep2/render_ep2.cjs` — render. `ep2/parse_comments.py` — teks komen → JSON. `ep2/music.py` — muzik asli.
- `ep2/intro.mp3`, `ep2/outro.mp3` (penutup Episod), `ep2/outro_update.mp3` (penutup update), masa perkataan dalam `ep2/voice_words.json`.

## Aliran kerja

### 1. Dapatkan komen
Pengguna hantar tangkap layar atau teks, **asing ikut platform**. Dari tangkap layar, baca sendiri:
nama akaun (abaikan balasan pemilik akaun/"Author"), jenis haiwan, nama. Jika nama haiwan tiada,
guna nama yang munasabah (cth "Milo" untuk kucing milo) dan **beritahu pengguna** supaya boleh ditukar.
Untuk teks: `python3 ep2/parse_comments.py komen.txt TikTok ep2/data/tiktok.json` (format baris `akaun: komen`).

### 2. Tulis data `ep2/data/<platform>.json`
```json
{"platform": "Threads", "mode": "update",
 "entries": [{"user": "watayakunija", "animal": "kucing juling", "name": "Juling"}]}
```
- `platform`: TikTok | Facebook | YouTube | Threads | Instagram (jadi lencana "EDISI …").
- `mode`: `"update"` = video sementara sebelum tarikh tutup (papan UPDATE, penutup "tambah lagi gais").
  Tiada `mode` = Episod penuh selepas tarikh tutup (papan EPISOD 2, penutup "Nantikan Episod 3").
- `animal` mesti padan kunci `DRAWN` (dilukis) atau `EMOJI` (emoji); lain-lain jadi 🐾.
  Dilukis sekarang: kucing, kambing, itik, ayam, anak ayam, arnab, harimau, kucing juling, kucing milo, ikan laga (dalam balang), ayam racing, sugar glider.

### 3. Haiwan khas yang diminta (cth "kucing mata juling", "kucing pakai cermin mata")
Tambah fungsi dalam `ep2/ep2_part.js` di bahagian "kucing khas": panggil lukisan asas (cth `cat(x,y,t,s,dir)`)
kemudian lukis tambahan dalam transform yang sama (`g.translate(x,y);g.scale(s*dir,s)`; kepala kucing di `translate(52,-90)`).
Teks atas haiwan perlu `g.scale(dir,1)` supaya tak terbalik. Daftar: `DRAW.kunci=fn` dan tambah ke `DRAWN`.
Haiwan popular baharu (bukan varian) lebih baik dilukis penuh dalam `scene.html` (gaya: garis `INK` tebal, warna rata, bayang `shadow`).

### 4. Suara (ElevenLabs MCP)
- Suara: **"Hafiz - Energetic Cartoon Character"**, `voice_id LkSPBLr5WF7APTCqF4ZJ`, `model_id eleven_v4`, `generations_count 1`.
- `intro.mp3` dan `outro.mp3` boleh guna semula (tiada kredit). `outro_update.mp3` menyebut jumlah ("baru dua je"),
  jadi untuk update dengan jumlah lain, jana penutup baru, contoh:
  *"Wah, dah ada penduduk! Tapi baru {N} je... Tambah lagi gais, kita nak kampung ni meriah! Komen jenis haiwan dengan nama dia sekarang. Tarikh tutup, Ahad dua puluh tujuh Disember!"*
  Simpan sebagai `ep2/outro_update.mp3`; salin `words` (text,start,end) ke `voice_words.json` kunci `outro_update`
  (gabung "dua puluh tujuh" jadi satu perkataan "27"). Jika teks penutup berubah panjang, kemas kini `TL.outroLen`
  dan masa papan dalam `overlays2` (cari `DATA.mode==='update'`).
- Muat turun audio guna `content_url` dari `creative_get_flow_run_status`. Beritahu pengguna kredit yang digunakan.

### 5. Pratonton, semak, render
```bash
cd kampung-kartun/ep2
node render_ep2.cjs data/threads.json x.mp4 5,12,20,28   # pratonton bingkai ke preview/
node render_ep2.cjs data/threads.json update-threads-<ringkas>.mp4
```
Gabungkan bingkai pratonton (`ffmpeg ... tile=`) dan **lihat sendiri** sebelum render penuh: haiwan nampak,
tak tertutup pokok, nama & @akaun betul, kapsyen tak terkeluar skrin. Buang `preview/` dan `x.mp4` selepas itu.

### 6. Hantar
- `SendUserFile` dengan `display: "render"`.
- Commit + push ke cabang kerja sesi (jangan masukkan model ID dalam mesej commit).
- Dalam balasan: senarai siapa masuk (haiwan + @akaun), andaian yang dibuat (nama haiwan yang diteka),
  kredit ElevenLabs, dan **kapsyen sedia tampal** untuk platform itu.

## Templat kapsyen
Update:
```
UPDATE Kampung Kita! 🏡
Penduduk baru dah sampai 🐾
{Nama} (@akaun) & {Nama} (@akaun), terima kasih!

Tambah lagi gais, kita nak meriah! 🙌
Komen: HAIWAN + NAMA, haiwan apa pun boleh
⏰ Tutup Ahad 27 Dis, 9 malam
```
Episod penuh: "EPISOD 2 Kampung Kita dah meriah! 🎉 {N} penduduk baru… Cari haiwan korang & tag kawan! Nantikan Episod 3 👀"
Hashtag asas: `#KampungKita #AnimasiMalaysia #KartunMelayu` (+ `#fypmalaysia` TikTok, `#Shorts` YouTube; tajuk YouTube < 70 aksara).

## Had yang perlu diberitahu
- Tak boleh baca komen terus dari platform — pengguna mesti hantar tangkap layar/teks.
- Ratusan penyertaan: video jadi panjang (≈0.35–0.5s seorang) dan nama hanya dipapar di sekitar haiwan semasa;
  cadangkan pecah beberapa bahagian jika > ~150.
