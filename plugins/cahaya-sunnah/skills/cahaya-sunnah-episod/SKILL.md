---
name: cahaya-sunnah-episod
description: Hasilkan satu episod siri CAHAYA SUNNAH – 1 Hari 1 Hadis (hadis Sahih al-Bukhari, Bahasa Melayu Malaysia, video menegak 9:16) dari hujung ke hujung — pakej produksi, arahan pengarah, VO dan dialog ElevenLabs, dan filem animasi yang dirender dengan kod dalam gaya Lemo-Opuscar yang paling sesuai dengan episod itu (MP4 + poster + sarikata). Guna bila pengguna minta episod baru siri ini ("buat episod 2", "hadis seterusnya", "EP003 tentang senyum"), minta filem/animasi untuk hadis tertentu dalam gaya siri, atau minta bina semula/ubah episod sedia ada.
---

# CAHAYA SUNNAH — episod baru

Satu episod = satu hadis sahih → satu filem menegak 45–90 s. **Gaya visual tidak dikunci**: untuk setiap episod, pilih sendiri gaya Lemo-Opuscar yang paling sesuai dengan suasana hadis dan cerita (lihat "Pilih gaya"). Jangan tanya pengguna; nyatakan sahaja pilihan dan sebabnya. EP001 ("Niat", Bukhari no. 1, gaya Watercolor Brush) ialah episod rujukan: alat umum kemahiran ini diambil daripadanya, dan templat cat air menghasilkan semula garis masanya dengan tepat.

Bercakap dengan pengguna dalam Bahasa Melayu Malaysia.

## Peraturan yang tidak boleh dilanggar

**Ketepatan hadis**
- Hadis sebenar sahaja, daripada Sahih al-Bukhari: teks Arab, perawi (sahabat), nombor (penomboran Fuad Abdul Baqi) dan kitab/bab.
- Jangan reka kata-kata Nabi ﷺ. Dialog watak ialah cerita, bukan hadis, dan tidak boleh dikaitkan kepada Baginda.
- Teks Arab dari ingatan **mesti** ditanda "perlu semakan ustaz" dalam pakej dan dalam laporan akhir. Jika ada akses web, semak dengan sumber (cth. sunnah.com) dan nyatakan sumbernya.
- Ayat Al-Quran pada skrin, bacaan qari dan semakan dengan rujukan mufti Malaysia: guna kemahiran **rujukan-islam-malaysia** (`../rujukan-islam-malaysia/SKILL.md`). Teks ayat diambil daripada mushaf Rasm Uthmani, bukan ditaip; bacaan Al-Quran mesti qari sebenar, bukan suara AI; tulis `SEMAKAN.md` sebelum serah.

**Visual** (berlaku untuk semua gaya)
- Jangan gambarkan Nabi ﷺ, para sahabat, malaikat atau Allah SWT dalam apa jua bentuk (termasuk siluet, cahaya bertubuh atau tangan). Babak hadis ialah teks di atas kertas.
- Semua watak menutup aurat. Lelaki dewasa berbaju dan berkain/berseluar labuh. Watak perempuan bertudung labuh dan berpakaian longgar.
- Tiada muzik instrumental: hanya suara, bunyi persekitaran dan foley yang lembut.

**Format**
- 1080×1920, 30 fps.
- Struktur lima bahagian: Hook → Cerita → Hadis → Pengajaran → Penutup.
- Ayat penutup tetap: "Semoga kita dapat mengamalkan sunnah Rasulullah SAW." diikuti ajakan mengikuti halaman.

**Hak dan kredit**
- Jangan letak nama/kredit LemoLab, atau sebarang pengecam model, dalam filem atau fail pengguna. Pengecualian: `LICENSE`, `CREDITS` dan baris `LIB=`.
- Jangan sunting `$LIB/core` atau `$LIB/styles`.

**ElevenLabs**
- Setiap jana suara menggunakan kredit pengguna. Jangan sesekali ulang panggilan untuk "cuba lagi".
- Biarkan `generations_count` pada nilai lalai.

## Rujukan dalam kemahiran ini

| Fail | Guna |
|---|---|
| `BIBLE_VISUAL.md` | kunci watak (Aiman, Encik Hamid, Puan Zahra), palet, fon, peraturan visual Islam |
| `contoh/PAKEJ_PRODUKSI_EP001.md` | bentuk pakej produksi (14 bahagian) |
| `contoh/ARAHAN_PENGARAH_EP001.md` | pecahan klip, prompt video, skrip VO bertanda intonasi |
| `contoh/TREATMENT_EP001.md` | treatment filem: logline, senarai syot, peta isyarat bunyi |
| `contoh/film_EP001.js` | filem penuh: pembantu cat air, dunia, kamera, pose, babak A–J, sarikata, peristiwa bunyi |
| `templat/umum/` | alat untuk semua gaya: `timeline.py`, `mix.py`, `cues.mjs`, `mux6.sh`, `build.sh`, `episode.json`, fon (Amiri untuk teks Arab) |
| `templat/cat-air/` | khusus gaya Watercolor: enjin, rig watak berus, `index.html`, kertas |
| `scripts/episod_baru.sh` | sediakan folder filem episod baru untuk gaya yang dipilih |
| `scripts/asr.py` | whisper Melayu dengan masa setiap perkataan |

Repo siri: `cahaya-sunnah/` (`README.md`, `SENARAI_INDUK.md` = senarai hadis dan status episod). Episod disimpan di `cahaya-sunnah/episod/EPnnn-<tajuk>/`.

## Aliran kerja

### 1. Pilih hadis dan tulis pakej
1. Baca `cahaya-sunnah/SENARAI_INDUK.md` untuk mendapatkan hadis seterusnya, atau gunakan hadis yang pengguna minta.
2. Tulis `PAKEJ_PRODUKSI.md` ikut bentuk contoh: hadis (Arab, perawi, nombor, kitab), terjemahan, cerita, skrip, pengajaran, kapsyen dan tanda pagar.
3. Tulis `sarikata.srt`.
4. Kemas kini status dalam `SENARAI_INDUK.md`.

### 2. Arahan pengarah dan skrip VO
1. Tulis `ARAHAN_PENGARAH.md` ikut contoh.
2. Skrip VO dibahagi kepada baris V1…Vn mengikut struktur lima bahagian. Satu baris membawa satu idea. Baris hadis biasanya menjadi satu baris panjang (V5 dalam EP001).
3. Dialog watak dipisahkan sebagai DLG1…DLGn. Dialog mesti pendek: setiap 5 s dialog menambah kira-kira 5 s pada filem.

### 3. Suara (ElevenLabs, flow sedia ada `IRFoKKoiYpSNXgSEpz8g`, model `eleven_v4`)
Voice ID mesti diambil daripada `creative_list_voices`; jangan tulis dari ingatan. Suara yang digunakan dalam siri:

| Peranan | Nama suara |
|---|---|
| Pencerita | **Imran** |
| Aiman (budak) | **Hafiz** |
| Ayah | **Zain – Thoughtful Podcast Host** |

Untuk watak baru, pilih suara Melayu yang sesuai dan nyatakan pilihan itu kepada pengguna.

Langkah:
1. Jana VO pencerita sebagai satu take penuh, dan setiap watak sebagai satu take.
2. Tunggu siap dengan `creative_get_flow_run_status`, kemudian muat turun.
   - Hos fail ialah `elevenlabsusercontent.com`. Jika proksi menolak (403), minta kebenaran dengan `update_environment`.
3. Pendekkan jeda VO jika perlu dengan ffmpeg `silenceremove`/`atempo` (EP001: tempo ×1.10).
4. Tukar semua fail ke WAV 48 kHz mono:
   ```
   ffmpeg -i in.mp3 -ac 1 -ar 48000 audio/vo.wav
   ```
5. Potong setiap fail dialog kepada satu baris setiap fail: `audio/dlg1.wav`, `audio/dlg2.wav` dan seterusnya.

### 4. Pilih gaya
Pilih satu gaya daripada `$LIB/styles/` (ls) yang paling sesuai dengan hadis dan cerita episod ini. Pengguna menyerahkan pilihan ini kepada anda.

**Calon yang sesuai dengan siri** (tenang, hangat, boleh membawa watak dan halaman teks hadis):
- `watercolor`: cerita harian keluarga (EP001).
- `ink-wash`: renungan dan kesabaran.
- `gilded-illumination`: suasana manuskrip, sesuai untuk hadis tentang ilmu dan al-Quran.
- `paper-lantern`, `papercut-red`, `paper-popup`: kisah kanak-kanak dan kemesraan.
- `shadow-puppet`: rasa wayang kulit Melayu.
- `crayon-book`, `colored-pencil`: penonton kanak-kanak.
- `isometric-picture-book`: kampung atau masyarakat.
- `urban-sketch`, `marker-paper`, `one-line`.
- `woodcut`, `risograph`, `silkscreen-poster`.
- `sketchnote`, `whiteboard`: pengajaran berbentuk langkah.

**Elakkan:**
- Gaya lucu, karikatur atau ganas: `rubber-hose`, `pop-art`, `scifi-toon`, `game-show`, `microgame`, `backrooms`.
- Gaya berita, data atau teknologi yang dingin, kecuali hadis itu sendiri sesuai.
- `stained-glass`, kerana konotasi gereja.
- Gaya yang memerlukan watak suci digambarkan.

**Variasi:**
- Elakkan gaya yang sama tiga episod berturut-turut.
- Catat gaya setiap episod dalam `SENARAI_INDUK.md`.
- Pastikan gaya itu masih boleh mematuhi semua peraturan visual.

**Sebelum menulis apa-apa:**
- Baca `$LIB/DIRECTOR.md`, `$LIB/styles/<gaya>/STYLE.md` dan demo gaya itu.
- Muatkan kemahiran `lemo-opuscar:lemo-opuscar` untuk proses filemnya. Jika ia meminta pilihan gaya, gunakan pilihan anda di sini tanpa bertanya semula.
- Peraturan siri ini mengatasi palet muzik gaya: tiada muzik.

### 5. Sediakan projek filem
```sh
sh <skill>/scripts/episod_baru.sh cahaya-sunnah/episod/EP002-<tajuk> ep002-<tajuk> <gaya>
```
- `watercolor`: templat cat air lengkap disalin (enjin, rig watak, kertas).
- Gaya lain: hanya alat umum yang disalin. Bina `index.html` dan enjin 1080×1920 sendiri daripada `$LIB/styles/<gaya>/demo/`, mengikut STYLE.md.
  - Tukar W, H kepada 1080×1920 dan susun semula komposisi untuk skrin menegak.
  - Kekalkan kontrak halaman: `window.DUR`, `window.render(t)` yang deterministik, `window.READY`, `window.EV` dan `window.CUES`.
  - Muatkan `timeline.js` sebelum skrip filem.
  - Fon gaya mesti berlesen terbuka. Amiri sentiasa digunakan untuk teks Arab.
- Pustaka Lemo-Opuscar (`LIB`, lalai `/root/lemo-opuscar`) diperlukan.
  - Jika belum ada, pasang plugin `lemo-opuscar@lemolab` (marketplace `lemomo-ai/lemo-opuscar`) dan jalankan `setup.sh` kemahirannya.
  - Baca `$LIB/DIRECTOR.md` serta `$LIB/styles/<gaya>/STYLE.md` sekali bagi setiap sesi.
- Jalankan whisper untuk mendapatkan masa perkataan:
  ```
  python <skill>/scripts/asr.py audio/vo.wav audio/vo_words.json
  ```
  - Venv: `pip install faster-whisper`.
  - Ejaan whisper boleh tersasar ("Pagi sap tu", "buduk"). Ini cuma untuk masa. Sarikata tetap menggunakan teks skrip.
- Isi `episode.json`:
  - `vo_lines`: perkataan pertama setiap baris VO **mengikut ejaan whisper, huruf besar/kecil dikira**. "Niat" yang memulakan baris berbeza daripada "niat." di dalam ayat.
  - `dialog`: senarai fail dialog.
  - `order`: id dan jeda sebelum setiap baris. Jeda inilah pengarahan: ±0.4 s antara baris, dan ±2.7 s senyap sebelum hadis.
  - `end_pad`.
- Jalankan `python tools/timeline.py .`. Hasilnya `timeline.js` (DUR, PLACE, LINES dengan masa perkataan dan sampul mulut dialog). **Laporkan DUR kepada pengguna** jika jauh daripada 60 s.

### 6. Tulis `film.js`
- Untuk semua gaya, `contoh/film_EP001.js` ialah rujukan bagi struktur filem. Untuk gaya cat air, mulakan terus daripadanya.
- **Kekalkan infrastrukturnya:**
  - jam babak `T` yang dikira daripada PLACE/masa perkataan (`wt(id, i)`)
  - pembantu `wash`/`hand`/`mono`/`serif`/`leader`/`mist`/`wipe`/`pageTurn`
  - `buildCues` + `drawSubs` (sarikata italik dengan halo kertas, y ≈ 1745; `noBurn` untuk teks yang sudah ada di skrin)
  - `buildEvents` (window.EV untuk campuran bunyi)
  - `render(t)`
  - model sheet `?sheet=1`
- **Tulis semula** dunia, pose dan babak untuk cerita baru. Untuk gaya lain, lukisan, peralihan dan tipografi ikut STYLE.md gaya itu, bukan cat air.
- Jenis peristiwa bunyi baru (selain brush, pencil, mist, wipe, page, drop, ding, lamp dan bed/scrub/sweep/drip) mesti ditambah dalam `tools/mix.py`, misalnya bunyi gunting untuk gaya kertas atau bunyi pena untuk gaya lakar.
- (Cat air) `rig.js` memberi watak berus. Panggil `person(ctx, pose)` dengan medan `who`, `x`, `y`, `h`, `f`, `kneel`, `lean`, `walk`, `look`, `face`, `armF`/`armB`, `prop`.
  - Watak baru ditambah sebagai entri `CHAR` baru dengan pakaian yang menutup aurat.
- **Jika gaya cat air:**
  - Kertas ialah warna putih.
  - Benda melukis dirinya sendiri, sapuan demi sapuan.
  - Peralihan menggunakan sapuan berus, kabus atau selak halaman. Tiada potongan keras.
  - Satu warna aksen sahaja: emas.
- **Babak hadis:**
  - "Sabda Rasulullah ﷺ" dalam bingkai emas.
  - Rupa babak ini ikut gaya, tetapi isinya tetap. Teks Arab Amiri ±64 px ditulis dari kanan ke kiri, disegerakkan dengan masa perkataan VO.
  - Terjemahan Melayu ±46 px, baris demi baris.
  - Kad rujukan: "RIWAYAT AL-BUKHARI, NO. n / KITAB … · PERAWI: …".
  - Gunakan seluruh tinggi skrin; jangan sumbat semuanya di separuh atas.
- Semak hasil dengan still dan helaian kontak:
  ```
  cd $LIB && node core/render/still.mjs <proj> t1 t2 … --size 1080x1920 --out <scratch>/st
  .venv/bin/python core/render/sheet.py <scratch>/c.jpg <scratch>/st/*.jpg --cols 5 --w 400
  ```
  Kemudian **lihat** helaian itu dan betulkan:
  - teks yang terpotong di tepi
  - kepala watak yang bertindih
  - sarikata yang bertembung dengan label
  - babak yang terlalu singkat (< 1.5 s)

### 7. Bina dan semak
```sh
sh build.sh
```
Langkah dalam skrip ini:
1. aset statik gaya (`tools/pre.sh`, jika ada)
2. garis masa
3. `events.json`
4. `tools/mix.py` → `out/mix.wav`
5. video 30 fps
6. sarikata `subtitles_ms.srt`
7. mux
8. `poster.jpg` (bingkai poster ditetapkan dengan `POSTER_T=<saat> sh build.sh`)

Mux bergantung pada versi ffmpeg:
- ffmpeg 7 ke atas: `$LIB/core/render/mux.sh`.
- ffmpeg 6: `tools/mux6.sh` (loudnorm dua laluan ke −14 LUFS). Jangan pasang perisian sistem tanpa bertanya.

Semakan wajib sebelum menyerahkan:
- [ ] Poster berbeza daripada poster demo gaya itu sekurang-kurangnya pada 4 daripada 6 aspek.
- [ ] Helaian kontak 15–18 bingkai daripada MP4 akhir dilihat dan kemas.
- [ ] Kelantangan ±−14 LUFS, puncak ≤ −1 dB (mux mencetaknya).
- [ ] `ffmpeg -i film.mp4 -vf blackdetect=d=0.3:pix_th=0.1 -an -f null -` tidak menemui apa-apa.
- [ ] `scripts/asr.py film.mp4` mendengar semua ayat skrip. Abaikan halusinasi "Terima kasih" di hujung yang senyap.
- [ ] `grep -rniE "lemo ?lab|opus 5\.5" <proj> --exclude=LICENSE --exclude=CREDITS` tiada hasil (kecuali baris `LIB=`).
- [ ] `CREDITS` dikemas kini: suara yang digunakan, fon OFL, kod MIT, bunyi prosedur, dan nombor hadis.

### 8. Serah
1. Commit ke branch kerja (folder `out/` diabaikan oleh git) dan push.
2. Hantar MP4 dan poster kepada pengguna.
3. Laporkan dalam Bahasa Melayu:
   - gaya yang dipilih dan sebabnya
   - tempat folder dan fail
   - panjang filem
   - kredit ElevenLabs yang digunakan
   - bahawa `CREDITS` menyenaraikan bahan pihak ketiga dan lesennya
   - bahawa pengguna bertanggungjawab atas bahan yang digunakan
   - bahawa **teks Arab dan terjemahan perlu disemak oleh ustaz** sebelum diterbitkan

## Perangkap yang sudah ditemui
- `faster-whisper` gagal dengan PyAV (`metadata_errors` TypeError). `scripts/asr.py` mengelaknya dengan menyahkod melalui ffmpeg ke numpy.
- `mux.sh` pustaka menolak ffmpeg 6. Gunakan `tools/mux6.sh`.
- `compress()` dalam `sfx.py` ialah gelung Python: ±5 s untuk 90 s audio. Itu normal.
- Render 88 s mengambil ±2.5 minit dengan 3 pekerja. Jalankan di latar belakang dan tunggu sehingga proses tamat.
- (Cat air) Tetingkap kekisi dan atap: pokok palma mesti berada di belakang bumbung, bukan melintasinya.
- (Cat air) Mod "kneel" dua watak berdekatan: jarakkan ≥ 450 px supaya kepala tidak bertindih.
