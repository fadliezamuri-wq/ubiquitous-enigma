// Tetapan laman jualan. Ubah fail ini sahaja.
window.BENTUKBADAN = {
  // URL Web App Google Apps Script (rujuk PANDUAN-PERCUMA.md). Contoh:
  // "https://script.google.com/macros/s/AKfy.../exec"
  SKRIP_URL: "https://script.google.com/macros/s/AKfycbxi6jehcxfCEEVv_6Pvqtgla8zaMmKdMHAXpaTE02QRJp7sUu_5yeNmL0zADNyjDvV_JQ/exec",

  // true = pilihan FPX (ToyyibPay) dipaparkan. Pastikan Script properties ToyyibPay sudah diisi dalam Apps Script.
  fpx: true,

  // Harga (mesti sama dengan KONFIG.PAKEJ dalam Kod.gs)
  pakej: [
    { id: "resepi", nama: "Buku Resepi", harga: 29 },
    { id: "latihan", nama: "Buku Latihan", harga: 29 },
    // Promo pelancaran hingga 31 Dis 2026. Pada 1 Jan: tukar harga ke 49 dan buang hargaAsal.
    { id: "kombo", nama: "Pakej Kombo (2 Buku)", harga: 39, hargaAsal: 49 },
  ],
  bank: { nama: "Maybank", akaun: "165125151114", pemilik: "FADLIE BIN ZAMURI" },
  whatsapp: "60128468912",
};
