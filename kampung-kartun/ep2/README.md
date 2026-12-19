# Kampung Kita — Episod 2 (templat)

Video Episod 2 dijana automatik daripada senarai komen. Satu video untuk setiap platform.

## Langkah selepas tarikh tutup

1. Salin komen setiap platform ke fail teks, satu komen satu baris:
   ```
   nama_akaun: kucing Oyen
   nama_akaun2 | harimau Pak Belang
   ```
   Simpan sebagai `data/komen_tiktok.txt`, `data/komen_facebook.txt`, `data/komen_youtube.txt`.

2. Tukar kepada data (1 akaun = 1 haiwan, komen tanpa haiwan+nama diabaikan):
   ```
   python3 parse_comments.py data/komen_tiktok.txt TikTok data/tiktok.json
   python3 parse_comments.py data/komen_facebook.txt Facebook data/facebook.json
   python3 parse_comments.py data/komen_youtube.txt YouTube data/youtube.json
   ```
   Semak fail `.json` (betulkan nama/haiwan kalau perlu).

3. Render:
   ```
   node render_ep2.cjs data/tiktok.json episod2-tiktok.mp4
   node render_ep2.cjs data/facebook.json episod2-facebook.mp4
   node render_ep2.cjs data/youtube.json episod2-youtube.mp4
   ```
   Pratonton beberapa saat sahaja: `node render_ep2.cjs data/tiktok.json x.mp4 5,15,30`

## Apa yang ada dalam video
- Pembuka bersuara: "Ingat lagi Kampung Kita yang sunyi tu?…" + papan **EPISOD 2** + lencana **EDISI <PLATFORM>**.
- Perarakan: setiap haiwan jatuh ke kampung, kamera ikut, kad bawah tunjuk **nama haiwan + @akaun**, kiraan `3 / 25`.
- Ringkasan: "**N PENDUDUK BARU!**", kemudian penutup bersuara dan papan **Nantikan Episod 3**.
- Tempoh menyesuaikan jumlah penyertaan (10 orang ≈ 45s, 80 orang ≈ 69s).

## Haiwan
- Dilukis khas: kucing, kambing, itik, ayam, anak ayam, arnab, harimau.
- Kucing khas permintaan penonton: `kucing juling` (mata juling) dan `kucing milo` (baju hijau MILO + makan serbuk Milo). Tulis nilai `animal` tepat begitu dalam fail `.json`.
- Lain-lain (lembu, zirafah, naga, buaya, panda, …): guna emoji kartun. Senarai dalam `EMOJI` di `ep2_part.js`; haiwan yang tak dikenali jadi 🐾.

## Fail
- `ep2_part.js` — babak Episod 2. `build.py` gabungkan dengan dunia/haiwan dari `../scene.html` jadi `scene2.html`.
- `intro.mp3`, `outro.mp3`, `voice_words.json` — suara (ElevenLabs, suara "Hafiz").
- `music.py` — muzik latar asli dijana sendiri (bebas hak cipta).
- `data/contoh_komen.txt`, `data/contoh.json` — contoh rekaan untuk ujian.
