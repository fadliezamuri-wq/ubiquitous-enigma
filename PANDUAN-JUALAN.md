# Panduan Mula Menjual Ebook BentukBadan

Panduan ini menerangkan cara menjadikan laman jualan ebook hidup di internet, supaya orang boleh membeli dan
menerima ebook melalui e-mel. Ikut langkah mengikut urutan. Anggaran masa: 1 hingga 2 jam.

> Nama butang dan menu di laman Railway, Resend dan ToyyibPay mungkin berubah sedikit dari semasa ke semasa.
> Jika tidak sama sepenuhnya, cari pilihan yang paling hampir maksudnya.

---

## Gambaran ringkas

| # | Perkara | Untuk apa | Wajib? | Kos anggaran |
|---|---------|-----------|--------|--------------|
| 1 | Domain (contoh `bentukbadan.com`) | Alamat laman & alamat e-mel penghantar | Wajib | RM40–RM100 setahun |
| 2 | Railway | "Rumah" laman web di internet (pelayan) | Wajib | ~USD5 (≈RM23) sebulan |
| 3 | Resend | Menghantar ebook ke e-mel pembeli | Wajib | Percuma (hingga 100 e-mel sehari) |
| 4 | Akaun admin | Menyemak dan mengesahkan pesanan | Wajib | Percuma |
| 5 | ToyyibPay | Bayaran FPX automatik | Pilihan | Percuma daftar, caj kecil setiap transaksi |

Nama pemilik akaun (**FADLIE BIN ZAMURI**), nombor akaun Maybank (**165125151114**) dan WhatsApp
(**0128468912**) sudah dimasukkan dalam laman.

---

## Langkah 1: Beli domain

Domain ialah alamat laman anda, contohnya `bentukbadan.com`. Ia juga diperlukan supaya e-mel ebook dihantar
daripada alamat seperti `ebook@bentukbadan.com` dan tidak masuk ke folder spam.

1. Pergi ke penjual domain seperti **Cloudflare** (cloudflare.com), **Namecheap** atau **Exabytes** (untuk `.my`).
2. Cari nama yang anda mahu dan beli (pilih tempoh 1 tahun).
3. Simpan maklumat log masuk. Anda akan kembali ke bahagian **DNS** domain ini dalam Langkah 2 dan 3.

---

## Langkah 2: Pasang laman di Railway

Railway ialah perkhidmatan yang menjalankan laman web anda 24 jam di internet. Kod laman sudah ada dalam
GitHub anda (`fadliezamuri-wq/ubiquitous-enigma`), dan fail `railway.json` sudah disediakan supaya Railway tahu
cara menjalankannya.

> Penting: perubahan terbaharu berada dalam branch `claude/clever-euler-4e319v`. Gabungkan (merge) branch ini ke
> branch utama di GitHub dahulu, atau pilih branch ini semasa menyambung di Railway.

### 2a. Cipta projek
1. Pergi ke **railway.com** → *Login* → pilih **Login with GitHub**.
2. Langgan pelan **Hobby** (≈USD5 sebulan). Pelan percuma tidak sesuai untuk laman yang mesti sentiasa hidup.
3. Tekan **New Project** → **Deploy from GitHub repo** → pilih `ubiquitous-enigma`.

### 2b. Tambah storan (supaya rekod pesanan tidak hilang)
1. Dalam projek, klik kanan pada servis → **Attach Volume** (atau *Add Volume*).
2. Isikan *Mount path*: `/data`

### 2c. Isi pemboleh ubah (Variables)
Buka servis → tab **Variables** → *Raw Editor*, kemudian tampal yang berikut dan ubah nilai yang ditanda:

```
NODE_ENV=production
TRUST_PROXY=1
DATA_DIR=/data
LAMAN_UTAMA=ebook
BASE_URL=https://bentukbadan.com            ← tukar kepada domain anda
SESSION_SECRET=tukar-kepada-rentetan-rawak-panjang-sekurang-kurangnya-40-aksara
ADMIN_EMAILS=emel-anda@gmail.com           ← e-mel anda untuk log masuk admin
EBOOK_HARGA_RESEPI=29
EBOOK_HARGA_LATIHAN=29
EBOOK_HARGA_KOMBO=49
RESEND_API_KEY=                              ← diisi dalam Langkah 3
MAIL_FROM=BentukBadan <ebook@bentukbadan.com> ← tukar kepada domain anda
```

Untuk `SESSION_SECRET`, taip apa-apa rentetan huruf dan nombor yang panjang dan rawak (contoh: tekan papan
kekunci secara rawak 50 kali). Jangan kongsi dengan sesiapa.

### 2d. Sambungkan domain
1. Servis → **Settings** → **Networking** → **Custom Domain** → masukkan `bentukbadan.com`.
2. Railway akan memberi satu rekod (biasanya jenis **CNAME**). Salin rekod itu ke bahagian **DNS** di laman
   penjual domain anda.
3. Tunggu 5 minit hingga beberapa jam. Bila siap, buka `https://bentukbadan.com`. Laman jualan sepatutnya muncul.

---

## Langkah 3: Sambungkan e-mel (Resend)

Tanpa langkah ini, **ebook tidak akan dihantar** kepada pembeli.

1. Pergi ke **resend.com** → daftar akaun percuma.
2. Menu **Domains** → **Add Domain** → masukkan `bentukbadan.com`.
3. Resend akan memaparkan beberapa rekod DNS (jenis **TXT** dan **MX**). Salin setiap satu ke bahagian **DNS**
   di laman penjual domain anda, sama seperti Langkah 2d.
4. Kembali ke Resend dan tekan **Verify**. Tunggu sehingga status bertukar kepada **Verified** (boleh mengambil
   masa sehingga beberapa jam).
5. Menu **API Keys** → **Create API Key** → salin kunci yang bermula dengan `re_...`.
6. Di Railway → **Variables**, isikan `RESEND_API_KEY` dengan kunci tadi. Pastikan `MAIL_FROM` menggunakan
   domain yang sama, contohnya `BentukBadan <ebook@bentukbadan.com>`.

> Jangan sesekali kongsi kunci `re_...` dalam WhatsApp atau media sosial.

---

## Langkah 4: Cipta akaun admin

1. Buka `https://bentukbadan.com/index.html` → tekan **Daftar**.
2. Daftar menggunakan **e-mel yang sama** seperti dalam `ADMIN_EMAILS` (contoh `emel-anda@gmail.com`).
3. Buka `https://bentukbadan.com/admin` → log masuk. Anda akan nampak papan pemuka dengan bahagian
   **Pesanan ebook**.

---

## Langkah 5: Uji sebelum promosi

Buat satu pembelian percubaan menggunakan e-mel anda sendiri:

1. Buka laman jualan → isi borang dengan e-mel anda → pilih **Pindahan bank**.
2. Pindahkan RM29 atau RM49 dari akaun lain (atau isi butiran percubaan) → tekan **Hantar butiran pembayaran**.
3. Semak e-mel: anda patut menerima e-mel **"Pesanan … sedang disemak"** dan e-mel makluman admin.
4. Di `/admin`, tekan **Sahkan & hantar ebook**.
5. Semak e-mel sekali lagi: ebook PDF patut tiba sebagai lampiran, bersama butang muat turun.

Jika e-mel tidak sampai, semak folder Spam, kemudian semak lajur **Status** di `/admin` untuk mesej ralat.

---

## Langkah 6 (pilihan): Aktifkan FPX melalui ToyyibPay

Dengan FPX, pembeli membayar dalam talian dan ebook dihantar **secara automatik** tanpa perlu anda sahkan.

1. Daftar di **toyyibpay.com** dan sambungkan akaun Maybank anda (ikut proses pengesahan mereka).
2. Cipta satu **Category** (contoh: "Ebook BentukBadan").
3. Salin **User Secret Key** dan **Category Code**.
4. Di Railway → **Variables**, tambah:
   ```
   TOYYIBPAY_BASE=https://toyyibpay.com
   TOYYIBPAY_SECRET_KEY=...
   TOYYIBPAY_CATEGORY_CODE=...
   ```
5. Pilihan FPX di laman jualan akan aktif secara automatik. Wang jualan dimasukkan ke akaun Maybank anda
   oleh ToyyibPay.

---

## Rutin harian selepas mula menjual

**Pembeli guna pindahan bank:**
1. Anda menerima e-mel "Pesanan baharu …" yang mengandungi nama pembayar, bank dan nombor rujukan.
2. Buka aplikasi Maybank (MAE / Maybank2u) dan semak wang telah masuk dengan jumlah yang betul.
3. Buka `/admin` → **Sahkan & hantar ebook**. Siap.
4. Jika wang tidak masuk selepas 1–2 hari, tekan **Tolak** dan hubungi pembeli melalui WhatsApp.

**Pembeli guna FPX:** tiada tindakan diperlukan. Pantau sahaja di `/admin`.

**Pembeli kata tak terima e-mel:** minta semak folder Spam. Jika masih tiada, tekan **Hantar semula** di
`/admin`, atau salin pautan muat turun dan hantar melalui WhatsApp.
