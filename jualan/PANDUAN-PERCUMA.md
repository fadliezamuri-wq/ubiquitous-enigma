# Panduan Laman Jualan Ebook PERCUMA (RM0)

Semua alat dalam panduan ini percuma: **Google Drive, Google Sheet, Gmail, Google Apps Script** dan **Netlify**.
Anggaran masa: 20 hingga 30 minit, sekali sahaja.

## Cara sistem ini berfungsi

```
Pembeli buka laman → pindah wang ke Maybank → isi borang
        ↓
Pesanan masuk ke Google Sheet "Pesanan Ebook BentukBadan"
Pembeli dapat e-mel "pesanan diterima" · Anda dapat e-mel "pesanan baharu"
        ↓
Anda semak aplikasi MAE / Maybank2u → wang dah masuk?
        ↓
Tukar Status dalam Sheet kepada SAH → Gmail anda terus hantar ebook PDF kepada pembeli ✅
```

## Yang sudah disediakan dalam Google Drive anda

Folder **"BentukBadan Ebook"** di Google Drive anda mengandungi:

| Fail | Keterangan |
|------|------------|
| `BentukBadan-Buku-Latihan.pdf` | Ebook latihan |
| `BentukBadan-100-Hidangan.pdf` | Ebook resepi (rujuk Langkah 1) |
| `Pesanan Ebook BentukBadan` | Google Sheet pesanan. Lajur Status ada senarai pilihan |

---

## Langkah 1: Pastikan kedua-dua ebook ada dalam folder Drive

Buka folder **BentukBadan Ebook** di drive.google.com. Jika `BentukBadan-100-Hidangan.pdf` belum ada,
seret fail itu ke dalam folder tersebut. Kemudian buka fail itu → **⋮ → Share → Copy link**. ID fail ialah
bahagian antara `/d/` dan `/view` dalam pautan, contohnya:

`https://drive.google.com/file/d/`**`1AbCdEfGh...`**`/view`

## Langkah 2: Pasang skrip penghantar ebook

1. Buka Google Sheet **"Pesanan Ebook BentukBadan"**.
2. Menu **Sambungan (Extensions) → Apps Script**.
3. Padam semua kod yang ada. Salin **semua** isi fail `jualan/Kod.gs` dan tampal di situ.
4. Dalam kod, cari baris `resepi: "ISI_ID_FAIL_BUKU_RESEPI"` dan gantikan dengan ID fail daripada Langkah 1
   (kekalkan tanda petik). Jika ID sudah diisi, langkau langkah ini.
5. Tekan ikon **💾 Simpan**.
6. Di bar atas, pilih fungsi **`pasang`** → tekan **▶ Jalankan (Run)**.
   - Google akan meminta kebenaran: tekan **Review permissions** → pilih akaun anda.
   - Jika muncul "Google hasn't verified this app": tekan **Advanced → Go to … (unsafe)** → **Allow**.
     Ini normal kerana skrip ini milik anda sendiri.
7. (Disyorkan) Pilih fungsi **`ujiHantarKeSayaSendiri`** → **Jalankan**. Anda patut menerima e-mel ujian
   berserta kedua-dua ebook dalam Gmail anda.

## Langkah 3: Terbitkan skrip sebagai "Web App"

1. Masih dalam Apps Script, tekan **Deploy → New deployment**.
2. Tekan ikon ⚙️ di sebelah "Select type" → pilih **Web app**.
3. Isikan:
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Tekan **Deploy** → salin **Web app URL** (bermula dengan `https://script.google.com/macros/s/…/exec`).
5. Masukkan URL itu ke dalam fail `jualan/laman/config.js` pada baris `SKRIP_URL: ""`, atau hantar URL itu
   kepada Claude untuk dimasukkan.

> Jika anda mengubah kod `Kod.gs` kemudian, buat **Deploy → Manage deployments → ✏️ → Version: New version →
> Deploy** supaya perubahan berkuat kuasa. URL kekal sama.

## Langkah 4: Terbitkan laman jualan di Netlify (percuma)

1. Daftar akaun percuma di **app.netlify.com** (boleh guna akaun Google).
2. Pergi ke **app.netlify.com/drop**.
3. Seret **folder `laman`** (yang mengandungi `index.html`, `config.js` dan folder `img`) ke kawasan yang ditunjukkan.
4. Dalam beberapa saat, laman anda hidup di alamat seperti `https://nama-rawak.netlify.app`.
5. Tukar nama alamat: **Site configuration → Change site name** → contohnya `bentukbadan`
   → alamat menjadi `https://bentukbadan.netlify.app`.

> Untuk mengemas kini laman kemudian: **Deploys → seret semula folder `laman`**.

## Langkah 5: Uji sekali sebelum promosi

1. Buka laman anda → isi borang menggunakan e-mel anda sendiri → **Hantar butiran pembayaran**.
2. Semak Gmail: anda patut menerima e-mel **"Pesanan … diterima"** dan **"Pesanan baharu …"**.
3. Buka Google Sheet → baris baharu muncul dengan Status **MENUNGGU SEMAKAN**.
4. Tukar Status kepada **SAH**. Dalam beberapa saat, lajur **Ebook Dihantar** bertukar kepada
   "Dihantar …" dan ebook sampai ke e-mel anda.
5. Padam baris ujian itu.

---

## Rutin harian

| Situasi | Tindakan anda |
|---------|---------------|
| Dapat e-mel "Pesanan baharu" | Semak MAE/Maybank2u. Wang masuk → tukar Status kepada **SAH** |
| Wang tidak masuk selepas 1–2 hari | Tukar Status kepada **DITOLAK** dan WhatsApp pembeli |
| Pembeli kata tak terima ebook | Minta semak folder Spam. Kemudian tukar Status kepada **HANTAR SEMULA** |
| Lajur "Ebook Dihantar" tertulis **RALAT** | Baca mesej ralat. Biasanya ID fail salah atau kuota e-mel harian habis |

## Had versi percuma

- Gmail percuma boleh menghantar kira-kira **100 e-mel sehari**. Setiap pesanan menggunakan 3 e-mel (pembeli,
  anda, dan ebook), jadi kira-kira **30 pesanan sehari**. Memadai untuk permulaan.
- Pengesahan bayaran dibuat secara manual (satu klik dalam Sheet).
- Alamat laman berbentuk `bentukbadan.netlify.app`. Domain sendiri boleh disambungkan kemudian.

## Menukar harga

Ubah harga di **dua tempat** supaya sama:
1. `jualan/laman/config.js` (harga yang dipaparkan) → seret semula folder ke Netlify.
2. `KONFIG.PAKEJ` dalam Apps Script (harga yang direkod) → Simpan → Deploy versi baharu.
