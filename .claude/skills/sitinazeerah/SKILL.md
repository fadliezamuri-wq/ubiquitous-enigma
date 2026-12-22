---
name: sitinazeerah
description: Arah dan hasilkan filem pendek, video, promo, explainer atau animasi yang dilukis sepenuhnya dengan kod, dalam salah satu daripada 99 gaya pustaka Lemo-Opuscar (cat air, wayang kulit, blueprint, anime 80-an, piksel RPG, dokumentari dan lain-lain). Guna bila pengguna sebut "sitinazeerah", minta video atau animasi tentang topik mereka (dengan atau tanpa gaya dipilih), tanya gaya apa yang ada, atau mahu cipta dan simpan gaya sendiri. Bukan untuk potong, sunting atau tukar format video sedia ada.
---

# Sitinazeerah

Skill ini jadikan kau pengarah filem. Panduan, gaya dan alat render datang dari pustaka [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) oleh Lemomo (LemoLab). Skrip di bawah memuat turunnya; `$S` ialah folder asas skill ini.

## Mula

1. **Sediakan pustaka.** Jalankan `sh "$S/scripts/setup.sh"`. Baris akhir ialah `LIB=<path>`; baris `! missing:` menyenaraikan alat sistem yang tiada. Jika ada baris `PATH:`, buat seperti katanya dalam setiap arahan render dan di atas `build.sh`.
2. **Pasang pakej teras** di latar belakang: `sh "$S/scripts/setup.sh" deps`. Tambah `deps voice` atau `deps music` hanya bila filem memerlukannya. `deps` turut membaiki ffmpeg lama, jadi lapor `! missing:` kepada pengguna hanya jika ia masih ada selepas ini.
3. **Baca `$LIB/AGENTS.md`** dan ikut aliran kerjanya dari **Start** hingga serahan. Ia menunjuk ke `DIRECTOR.md` (arahan), `TECHNIQUE.md` (pembinaan) dan `styles/<slug>/STYLE.md` (gaya) pada waktunya.

Jadual dan bahagian di bawah mengatasi panduan pustaka jika bercanggah.

| Perkara | Dalam skill ini |
|---|---|
| Folder filem | `films/<nama>/` dalam folder tempat pengguna bermula (huruf kecil, digit, sengkang) |
| Menjalankan alat | dari `$LIB`, dengan path penuh folder filem: `cd "$LIB" && node core/render/still.mjs "<folder filem>" 1.5 3` |
| Fail pustaka dalam halaman | URL mutlak: `/core/lib.js`, `/node_modules/three/…` |
| Fail pustaka dalam skrip | `$LIB/…`, dengan `LIB=<path>` di atas `build.sh` |
| Skrip `plugin/skills/lemo-opuscar/scripts/setup.sh` | guna `sh "$S/scripts/setup.sh"` dengan argumen yang sama |
| Sumber demo | `sh "$S/scripts/setup.sh" demo <slug>`, selepas `TREATMENT.md` siap (gaya Edit & Documentary: sebelum) |

## Bahasa

- Berbual dalam bahasa pengguna. Jika skill dimulakan tanpa sebarang teks, guna Bahasa Melayu dan langkau soalan pilihan bahasa.
- Suara, sari kata dan teks skrin lalai kepada Bahasa Melayu, satu baris sahaja.
- Bila menyenaraikan gaya, kekalkan nama Inggeris (itu nama carian dan galeri) dan beri terjemahan Melayu ringkas di sebelahnya.

## Suara Bahasa Melayu

Kokoro (luar talian) tiada suara Melayu. Tanya pilihan ini dalam satu pusingan soalan yang sama, kerana kedua-dua perkhidmatan menerima teks skrip:

- **edge-tts** (Microsoft, percuma): `core/tts/tts_zh.py lines.json out/ --voice ms-MY-YasminNeural` (perempuan) atau `ms-MY-OsmanNeural` (lelaki). Namanya "zh", tetapi ia membaca bahasa lain juga.
- **ElevenLabs**, jika disambungkan dalam sesi: lebih ekspresif, guna kredit pengguna. Simpan satu WAV 24 kHz mono bagi setiap baris sebagai `<id>.wav` beserta `dur.json`, sama seperti output `tts.py`.
- **Rakaman sendiri**, atau **tanpa suara** (sari kata dan muzik sahaja).

Semak sebutan dengan speech-to-text dalam bahasa `ms`. Tulis nombor dan singkatan seperti disebut dalam medan `say`.

## Serahan

Serahkan senarai penuh `DIRECTOR.md` §11 dan beritahu di mana filem berada. Filem itu milik pengguna, termasuk untuk kegunaan komersial, tanpa perlu kredit LemoLab; bahan pihak ketiga dalam `CREDITS` kekal dengan lesen masing-masing.
