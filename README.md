# ubiquitous-enigma

## Getting started

```sh
npm install
npm run build
npm start
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run build` | Compile TypeScript from `src/` to `dist/` |
| `npm start` | Run the compiled app |
| `npm run dev` | Recompile on change |
| `npm run typecheck` | Type-check without emitting |
| `npm test` | Run tests in `tests/` with the Node test runner |

## Structure

```
src/        Application source
tests/      Tests (*.test.ts)
dist/       Build output (git-ignored)
```

## Game: Rumah Pusaka (seram)

Game seram berlatarkan rumah pusaka di kampung, dengan 5 malam dan 5 hantu:
Toyol, Pocong, Pontianak, Langsuir dan Hantu Raya. Ada banyak jumpscare.

Setiap kali hantu menyerang, pemain kena **baca surah** dengan menyusun ayat-ayatnya
mengikut turutan yang betul sebelum masa tamat. Hantu tu hanya hilang selepas surah habis dibaca:

| Malam | Hantu | Surah |
| --- | --- | --- |
| 1 | Toyol | Al-Ikhlas |
| 2 | Pocong | Al-Falaq |
| 3 | Pontianak | An-Nas |
| 4 | Langsuir | Al-Fatihah |
| 5 | Hantu Raya | Ayat al-Kursi |

Cara main: buka `game/index.html` dalam pelayar (tak perlu install apa-apa). Pakai fon telinga.

## Video: Doa Harian Kanak-kanak

Video menegak 9:16 (1080×1920, 71 saat) dibuat sepenuhnya dengan kod dalam Remotion (`video/src/doa/`).
Struktur ikut video rujukan: 6 babak × 11.1 saat + outro 4 saat.

| # | Babak | Doa |
| --- | --- | --- |
| 1 | Bilik merah jambu, depan pinggan nasi | Doa sebelum makan |
| 2 | Malam, atas sejadah tepi balkoni | Doa sebelum tidur |
| 3 | Berjalan ke masjid bawa sejadah & tasbih | Doa keluar rumah |
| 4 | Dalam masjid, kamera zoom ke muka | Doa masuk masjid |
| 5 | Bangun dari katil waktu subuh | Doa bangun tidur |
| 6 | Dua budak, seorang bersin | Adab bersin (Alhamdulillah / Yarhamukallah) |

Muzik: `lagu/langkah-pulang.mp3`. Nama saluran & handle boleh ditukar dalam `video/src/doa/util.ts`
(`NAMA_SALURAN`, `HANDLE`).

```sh
cd video
npm i
npm run dev                                   # pratonton dalam Remotion Studio
npx remotion render DoaHarian out/doa-harian.mp4
```
