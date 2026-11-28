# AutoShorts 🎬

Potong video panjang (podcast, vlog, ceramah, live stream) jadi **klip pendek 9:16 siap posting**
untuk YouTube Shorts, TikTok dan Reels, semuanya automatik dan di komputer sendiri.

## Apa yang dia buat

| Langkah | Apa berlaku | Kenapa penting |
| --- | --- | --- |
| 1. Transkripsi | Whisper tukar suara → teks dengan masa setiap perkataan (Melayu, English, dll.) | Asas untuk sari kata & cari momen menarik |
| 2. Cari highlight | Setiap tetingkap diberi skor: **hook** 3 saat pertama (soalan, "kenapa", "rahsia", "jangan"...), tenaga & variasi audio, kepadatan cakap, kurang *dead air*, habis pada ayat lengkap, rentak potongan babak | Orang swipe dalam 1–3 saat. Klip mesti mula kuat & habis kemas |
| 3. Reframe 9:16 | "Kamera maya" ikut muka: diam bila subjek dalam zon tengah, pan perlahan bila bergerak, lompat terus bila ada *cut*. Tiada muka → video penuh atas latar kabur | Nampak macam dirakam jurukamera, bukan crop robot yang menggigil |
| 4. Sari kata | Gaya "word-by-word": 2–3 perkataan sebaris, perkataan aktif bertukar warna & *pop* | ~80% penonton tengok tanpa bunyi |
| 5. Hook title | Tajuk besar di atas untuk 3 saat pertama | Beri sebab untuk terus tengok |
| 6. Finishing | Color grade ringan + sharpen, audio dinormalkan ke **-14 LUFS** (standard YouTube/TikTok), high-pass, fade anti-klik, H.264 1080x1920 + faststart | Bunyi sekata dengan video lain, tak pecah, upload laju |
| 7. Packaging | Cadangan tajuk, caption & hashtag dalam `.txt` + thumbnail `.jpg` | Terus copy-paste masa upload |

## Install

Perlu **Python 3.10+** dan **ffmpeg**.

```sh
# macOS:   brew install ffmpeg
# Ubuntu:  sudo apt install ffmpeg
# Windows: winget install ffmpeg
cd autoshorts
pip install -r requirements.txt
```

Kali pertama transkripsi, model Whisper akan dimuat turun sekali (~500MB untuk `small`).

## Cara guna

### Cara mudah: web app

```sh
python -m autoshorts --web
```

Buka http://localhost:5000, seret video, tekan **Jana Shorts**. Klip boleh ditonton, dimuat turun
dan caption disalin terus dari situ.

### Command line

```sh
# 3 klip terbaik, bahasa Melayu
python -m autoshorts podcast.mp4 --lang ms

# 5 klip, 15–45 saat, gaya neon, hashtag sendiri
python -m autoshorts vlog.mp4 -n 5 --min 15 --max 45 --target 28 --style neon --tag podcastmalaysia

# Pilih sendiri bahagian (mm:ss-mm:ss)
python -m autoshorts ceramah.mp4 --clip 12:30-13:05 --clip 25:10-25:50

# Rakaman skrin/tutorial: video penuh atas latar kabur
python -m autoshorts tutorial.mp4 --reframe blur
```

Output masuk folder `<nama-video>_shorts/`:

```
short_01.mp4   ← video 1080x1920 siap upload
short_01.jpg   ← thumbnail
short_01.txt   ← tajuk + caption + hashtag
clips.json     ← semua data (skor, sebab dipilih, transkrip)
```

### Pilihan penting

| Pilihan | Default | Keterangan |
| --- | --- | --- |
| `-n` | 3 | Bilangan klip |
| `--min / --max / --target` | 20 / 59 / 35 | Panjang klip (saat). Shorts ≤ 60s; 25–40s biasanya paling banyak ditonton habis |
| `--lang` | auto | `ms`, `en`, `id`... Tetapkan untuk ketepatan lebih baik |
| `--model` | small | `base` laju, `medium`/`large-v3` lebih tepat (lebih lambat) |
| `--style` | bold | `bold`, `neon`, `clean` |
| `--reframe` | auto | `track` (ikut muka), `center`, `blur`, `fill` |
| `--fast` | | Render laju untuk preview |
| `--no-captions`, `--no-hook`, `--no-grade` | | Matikan ciri tertentu |

## Tips dari meja editor

- **Rakam dengan mikrofon yang baik.** Audio jelas = transkripsi tepat = highlight lebih bijak.
- **Bagi subjek ruang di tengah frame** masa rakam landskap. Crop 9:16 hanya ambil ~32% lebar.
- **Semak tajuk** dalam `.txt` sebelum post; itu cadangan, ubah ikut gaya channel kau.
- **Post konsisten**: 1 video panjang boleh jadi 5–10 Shorts. Guna `-n 8`.
- Hashtag `#shorts` dah ditambah automatik.

## Ujian

```sh
cd autoshorts && python -m pytest tests
```
