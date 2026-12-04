/**
 * BentukBadan: penerima pesanan ebook + bayaran FPX (ToyyibPay) + penghantar ebook.
 * Percuma: berjalan dalam akaun Google anda sendiri (Sheet, Drive, Gmail).
 *
 * Cara pasang (sekali sahaja), rujuk PANDUAN-PERCUMA.md:
 *  1. Buka Google Sheet "Pesanan Ebook BentukBadan" → Sambungan (Extensions) → Apps Script.
 *  2. Padam kod sedia ada, tampal SEMUA kod ini, tekan Simpan.
 *  3. Tetapan projek (ikon ⚙️) → Script properties → tambah:
 *       TOYYIBPAY_SECRET_KEY    = User Secret Key daripada ToyyibPay
 *       TOYYIBPAY_CATEGORY_CODE = Category Code daripada ToyyibPay
 *       LAMAN_URL               = alamat laman jualan, contoh https://bentukbadan.netlify.app
 *     (Tanpa tetapan ini, FPX dimatikan; pindahan bank dan DuitNow QR tetap berfungsi.)
 *  4. Pilih fungsi "pasang" → Jalankan (Run) → benarkan akses.
 *  5. Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone → Deploy.
 *     Salin URL web app dan masukkan ke dalam laman/config.js.
 *
 * Aliran kerja:
 *  - FPX: pembeli bayar → ToyyibPay memaklumkan skrip → skrip sahkan terus dengan ToyyibPay
 *    → Status bertukar SAH → ebook dihantar automatik.
 *  - DuitNow QR / pindahan bank: Status MENUNGGU SEMAKAN. Semak MAE, kemudian tukar Status kepada SAH
 *    → ebook dihantar automatik.
 *  - HANTAR SEMULA = hantar ebook sekali lagi.  DITOLAK = tiada tindakan.
 */

const KONFIG = {
  ID_SHEET: "1TEjJYrIsE8cKUw80CZdJCnVaCzpdRn6-U0vztgKEgW4",
  NAMA_TAB: "Pesanan",
  // ID fail PDF dalam Google Drive (folder "BentukBadan Ebook")
  FAIL: {
    resepi: "12XAX3qEsUjlDO2dzBXr5m8sF_xjCVFQv", // BentukBadan-100-Hidangan.pdf
    latihan: "1AXXUafRi0kSQlbIz3t64rkmzv1VuyeYL", // BentukBadan-Buku-Latihan.pdf
  },
  // Harga disemak di sini, bukan dipercayai daripada borang.
  PAKEJ: {
    resepi: { nama: "Buku Resepi", harga: 29, buku: ["resepi"] },
    latihan: { nama: "Buku Latihan", harga: 29, buku: ["latihan"] },
    kombo: { nama: "Pakej Kombo (2 Buku)", harga: 49, buku: ["resepi", "latihan"] },
  },
  TAJUK_BUKU: { resepi: "Buku Resepi: 100 Hidangan Malaysia", latihan: "Buku Latihan: 13 Program Bentuk Badan" },
  NAMA_PENGHANTAR: "BentukBadan",
  WHATSAPP: "60128468912",
  TOYYIBPAY_BASE: "https://toyyibpay.com", // sandbox: https://dev.toyyibpay.com
};

// Lajur (1 = A)
const K = { TARIKH: 1, ID: 2, NAMA: 3, EMEL: 4, TELEFON: 5, PAKEJ: 6, JUMLAH: 7, P_NAMA: 8, P_BANK: 9, P_RUJUKAN: 10, P_MASA: 11, NOTA: 12, STATUS: 13, DIHANTAR: 14 };
const LABEL_FPX = "FPX (ToyyibPay)";

/* ---------------- Pemasangan ---------------- */
function pasang() {
  const ss = SpreadsheetApp.openById(KONFIG.ID_SHEET);
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("semasaSuntingan").forSpreadsheet(ss).onEdit().create();
  semakFail_();
  GmailApp.getAliases();
  UrlFetchApp.getRequest("https://toyyibpay.com"); // minta kebenaran sambungan luar
  Logger.log("Siap dipasang. FPX: " + (fpxAktif_() ? "AKTIF" : "TIDAK AKTIF (isi Script properties)")
    + ". Kuota e-mel berbaki hari ini: " + MailApp.getRemainingDailyQuota());
}

function semakFail_() {
  Object.keys(KONFIG.FAIL).forEach((b) => DriveApp.getFileById(KONFIG.FAIL[b]).getName());
}

function tetapan_() {
  const p = PropertiesService.getScriptProperties();
  return {
    secret: (p.getProperty("TOYYIBPAY_SECRET_KEY") || "").trim(),
    kategori: (p.getProperty("TOYYIBPAY_CATEGORY_CODE") || "").trim(),
    laman: (p.getProperty("LAMAN_URL") || "").trim().replace(/\/+$/, ""),
  };
}
function fpxAktif_() {
  const t = tetapan_();
  return !!(t.secret && t.kategori && t.laman);
}

/* ---------------- Permintaan daripada laman & ToyyibPay ---------------- */
function doGet(e) {
  const p = (e && e.parameter) || {};
  // Laman memanggil ?bil=... selepas pembeli kembali dari FPX, untuk sahkan bayaran.
  if (p.bil) {
    const hasil = sahkanFpx_(String(p.bil));
    return jawab_({ ok: true, status: hasil.status, id: hasil.id });
  }
  return jawab_({ ok: true, fpx: fpxAktif_(), mesej: "Penerima pesanan BentukBadan aktif." });
}

function doPost(e) {
  // Callback ToyyibPay dihantar sebagai borang (billcode, status_id, order_id ...).
  if (e && e.parameter && e.parameter.billcode && !(e.postData && /^\s*\{/.test(e.postData.contents || ""))) {
    try { sahkanFpx_(String(e.parameter.billcode)); } catch (err) { console.error(err); }
    return ContentService.createTextOutput("OK");
  }
  return terimaPesanan_(e);
}

function terimaPesanan_(e) {
  const kunci = LockService.getScriptLock();
  try {
    kunci.waitLock(20000);
    const d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (d.laman) return jawab_({ ok: true }); // perangkap bot (medan tersembunyi)

    const teks = (v, max) => String(v == null ? "" : v).trim().slice(0, max);
    const nama = teks(d.nama, 80);
    const emel = teks(d.emel, 200).toLowerCase();
    const telefon = teks(d.telefon, 20).replace(/[^\d+]/g, "");
    const pakej = KONFIG.PAKEJ[d.pakej];
    const kaedah = ["fpx", "qr", "bank"].indexOf(d.kaedah) >= 0 ? d.kaedah : "bank";
    const p = d.pembayar || {};
    const ralat = (m) => jawab_({ ok: false, ralat: m });

    if (nama.length < 2) return ralat("Sila isi nama penuh.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emel)) return ralat("Alamat e-mel tidak sah. Ebook akan dihantar ke e-mel ini.");
    if (!/^\+?\d{9,15}$/.test(telefon)) return ralat("Nombor telefon tidak sah (contoh 0123456789).");
    if (!pakej) return ralat("Sila pilih pakej.");
    if (kaedah !== "fpx") {
      if (teks(p.nama, 80).length < 2) return ralat("Sila isi nama pemilik akaun yang membuat bayaran.");
      if (teks(p.bank, 60).length < 2) return ralat("Sila pilih bank yang digunakan untuk membayar.");
      if (teks(p.rujukan, 60).length < 3) return ralat("Sila isi nombor rujukan transaksi daripada resit bank.");
      if (!teks(p.masa, 40)) return ralat("Sila isi tarikh dan masa bayaran.");
    } else if (!fpxAktif_()) {
      return ralat("Bayaran FPX belum tersedia. Sila guna DuitNow QR atau pindahan bank.");
    }

    const id = /^EB[A-Z0-9]{6,16}$/.test(d.id || "") ? d.id : "EB" + Date.now().toString(36).toUpperCase();
    const tab = tab_();
    if (cariBaris_(K.ID, id)) return jawab_({ ok: true, id: id }); // borang dihantar dua kali

    const t = (v) => "'" + v; // elak Sheet menukar teks kepada formula atau nombor

    if (kaedah === "fpx") {
      const billCode = ciptaBil_(id, nama, emel, telefon, pakej);
      tab.appendRow([new Date(), id, t(nama), emel, t(telefon), pakej.nama, pakej.harga,
        t(nama), LABEL_FPX, t(billCode), "", "", "MENUNGGU FPX", ""]);
      return jawab_({ ok: true, id: id, url: KONFIG.TOYYIBPAY_BASE + "/" + billCode });
    }

    const label = kaedah === "qr" ? "DuitNow QR · " : "";
    tab.appendRow([new Date(), id, t(nama), emel, t(telefon), pakej.nama, pakej.harga,
      t(teks(p.nama, 80)), t(label + teks(p.bank, 60)), t(teks(p.rujukan, 60)), t(teks(p.masa, 40)), t(teks(p.nota, 200)),
      "MENUNGGU SEMAKAN", ""]);
    emelPembeliDiterima_(nama, emel, id, pakej);
    emelPemilik_(id, nama, emel, telefon, pakej, p, kaedah);
    return jawab_({ ok: true, id: id });
  } catch (err) {
    console.error(err);
    return jawab_({ ok: false, ralat: "Ralat sistem. Sila cuba lagi atau hubungi kami melalui WhatsApp." });
  } finally {
    try { kunci.releaseLock(); } catch (x) {}
  }
}

/* ---------------- ToyyibPay ---------------- */
function toyyib_(laluan, medan) {
  const res = UrlFetchApp.fetch(KONFIG.TOYYIBPAY_BASE + "/index.php/api/" + laluan, { method: "post", payload: medan, muteHttpExceptions: true });
  const teks = res.getContentText();
  if (res.getResponseCode() !== 200) throw new Error("ToyyibPay " + laluan + " HTTP " + res.getResponseCode() + ": " + teks.slice(0, 200));
  try { return JSON.parse(teks); } catch (x) { throw new Error("ToyyibPay " + laluan + ": " + teks.slice(0, 200)); }
}

function ciptaBil_(id, nama, emel, telefon, pakej) {
  const t = tetapan_();
  const data = toyyib_("createBill", {
    userSecretKey: t.secret,
    categoryCode: t.kategori,
    billName: "Ebook BentukBadan",                      // maks 30 aksara
    billDescription: pakej.nama.slice(0, 100),
    billPriceSetting: "1",
    billPayorInfo: "1",
    billAmount: String(Math.round(pakej.harga * 100)),  // dalam sen
    billReturnUrl: t.laman + "/", // ToyyibPay menambah ?status_id=..&billcode=..&order_id=..
    billCallbackUrl: ScriptApp.getService().getUrl(),
    billExternalReferenceNo: id,
    billTo: nama,
    billEmail: emel,
    billPhone: telefon,
    billSplitPayment: "0",
    billSplitPaymentArgs: "",
    billPaymentChannel: "0",                            // FPX
    billChargeToCustomer: "",                           // caj ditanggung penjual
    billExpiryDays: "1",
    billContentEmail: "Terima kasih! Ebook BentukBadan akan dihantar ke e-mel ini dalam beberapa minit.",
  });
  const kod = Array.isArray(data) && data[0] && data[0].BillCode;
  if (!kod) throw new Error("ToyyibPay createBill gagal: " + JSON.stringify(data).slice(0, 200));
  return kod;
}

// Jangan percaya parameter callback. Tanya ToyyibPay terus sama ada bil ini benar-benar dibayar.
function sahkanFpx_(billCode) {
  if (!/^[A-Za-z0-9]{4,40}$/.test(billCode)) return { status: "TIDAK SAH" };
  const kunci = LockService.getScriptLock();
  kunci.waitLock(25000);
  try {
    const baris = cariBaris_(K.P_RUJUKAN, billCode, LABEL_FPX);
    if (!baris) return { status: "TIDAK DIJUMPAI" };
    const tab = tab_();
    const nilai = tab.getRange(baris, 1, 1, K.DIHANTAR).getValues()[0];
    const id = String(nilai[K.ID - 1]);
    const status = String(nilai[K.STATUS - 1]);
    if (status !== "MENUNGGU FPX") return { status: status, id: id };

    const jumlahSen = Math.round(Number(nilai[K.JUMLAH - 1]) * 100);
    const urus = toyyib_("getBillTransactions", { billCode: billCode });
    const bayar = (Array.isArray(urus) ? urus : []).filter((x) =>
      String(x.billpaymentStatus) === "1"
      && (x.billExternalReferenceNo == null || x.billExternalReferenceNo === id)
      && (x.billpaymentAmount == null || Math.round(parseFloat(x.billpaymentAmount) * 100) === jumlahSen))[0];
    if (!bayar) return { status: "MENUNGGU FPX", id: id };

    tab.getRange(baris, K.P_MASA).setValue("'" + (bayar.billPaymentDate || Utilities.formatDate(new Date(), "Asia/Kuala_Lumpur", "d/M/yyyy HH:mm")));
    if (bayar.billpaymentInvoiceNo) tab.getRange(baris, K.NOTA).setValue("'Invois ToyyibPay: " + bayar.billpaymentInvoiceNo);
    tab.getRange(baris, K.STATUS).setValue("SAH");
    prosesBaris_(baris); // hantar ebook
    emelPemilikFpx_(id, nilai);
    return { status: "SAH", id: id };
  } finally {
    kunci.releaseLock();
  }
}

/* ---------------- Hantar ebook bila Status ditukar ---------------- */
function semasaSuntingan(e) {
  const julat = e.range;
  if (julat.getSheet().getName() !== KONFIG.NAMA_TAB || julat.getColumn() !== K.STATUS || julat.getRow() < 2) return;
  for (let r = julat.getRow(); r < julat.getRow() + julat.getNumRows(); r++) prosesBaris_(r);
}

function prosesBaris_(baris) {
  const tab = tab_();
  const nilai = tab.getRange(baris, 1, 1, K.DIHANTAR).getValues()[0];
  const status = String(nilai[K.STATUS - 1]).trim().toUpperCase();
  const sudahDihantar = String(nilai[K.DIHANTAR - 1]).indexOf("Dihantar") === 0;
  if (!(status === "SAH" && !sudahDihantar) && status !== "HANTAR SEMULA") return;

  const pakej = Object.values(KONFIG.PAKEJ).filter((p) => p.nama === nilai[K.PAKEJ - 1])[0];
  const sel = tab.getRange(baris, K.DIHANTAR);
  try {
    if (!pakej) throw new Error("Pakej tidak dikenali: " + nilai[K.PAKEJ - 1]);
    hantarEbook_(String(nilai[K.NAMA - 1]).replace(/^'/, ""), String(nilai[K.EMEL - 1]), String(nilai[K.ID - 1]), pakej);
    sel.setValue("Dihantar " + Utilities.formatDate(new Date(), "Asia/Kuala_Lumpur", "d/M/yyyy HH:mm"));
    if (status === "HANTAR SEMULA") tab.getRange(baris, K.STATUS).setValue("SAH");
  } catch (err) {
    sel.setValue("RALAT: " + String(err.message || err).slice(0, 200));
  }
}

function hantarEbook_(nama, emel, id, pakej) {
  const lampiran = pakej.buku.map((b) => DriveApp.getFileById(KONFIG.FAIL[b]).getBlob());
  const senarai = pakej.buku.map((b) => "• " + KONFIG.TAJUK_BUKU[b]).join("\n");
  GmailApp.sendEmail(emel, "Ebook BentukBadan anda (" + id + ")",
    "Hai " + nama + ",\n\nTerima kasih! Bayaran anda bagi " + pakej.nama + " (no. pesanan " + id + ") telah disahkan.\n\n"
    + "Ebook anda dilampirkan dalam e-mel ini:\n" + senarai + "\n\n"
    + "Simpan fail PDF dalam telefon (Files / Google Drive) supaya mudah dibuka di dapur atau di gimnasium.\n\n"
    + "Ada pertanyaan? WhatsApp kami: https://wa.me/" + KONFIG.WHATSAPP + "\n\nPasukan BentukBadan",
    {
      name: KONFIG.NAMA_PENGHANTAR,
      attachments: lampiran,
      htmlBody: bingkai_("Terima kasih! Ebook anda dah sampai 📘",
        "<p>Hai " + esc_(nama) + ",</p><p>Bayaran anda bagi <b>" + esc_(pakej.nama) + "</b> (no. pesanan <b>" + esc_(id) + "</b>) telah disahkan.</p>"
        + "<p>Ebook anda <b>dilampirkan dalam e-mel ini</b>:</p><ul>" + pakej.buku.map((b) => "<li>" + esc_(KONFIG.TAJUK_BUKU[b]) + "</li>").join("") + "</ul>"
        + "<p style=\"color:#5d6b62;font-size:14px\">Tip: simpan fail PDF dalam telefon supaya mudah dibuka di dapur atau di gimnasium.</p>"
        + "<p>Ada pertanyaan? <a href=\"https://wa.me/" + KONFIG.WHATSAPP + "\">WhatsApp kami</a>.</p>"),
    });
}

function emelPembeliDiterima_(nama, emel, id, pakej) {
  GmailApp.sendEmail(emel, "Pesanan " + id + " diterima, sedang disemak",
    "Hai " + nama + ",\n\nKami telah menerima pesanan anda (" + pakej.nama + ", RM" + pakej.harga + "). Bayaran anda sedang disemak. "
    + "Ebook akan dihantar ke e-mel ini sebaik sahaja bayaran disahkan, biasanya dalam tempoh 24 jam.\n\nPasukan BentukBadan",
    { name: KONFIG.NAMA_PENGHANTAR,
      htmlBody: bingkai_("Pesanan anda sedang disemak",
        "<p>Hai " + esc_(nama) + ",</p><p>Kami telah menerima pesanan <b>" + esc_(id) + "</b> (" + esc_(pakej.nama) + ", RM" + pakej.harga + ").</p>"
        + "<p>Ebook akan dihantar ke e-mel ini sebaik sahaja bayaran disahkan, <b>biasanya dalam tempoh 24 jam</b>.</p>") });
}

function emelPemilik_(id, nama, emel, telefon, pakej, p, kaedah) {
  const pemilik = Session.getEffectiveUser().getEmail();
  GmailApp.sendEmail(pemilik, "Pesanan baharu " + id + ": RM" + pakej.harga + " (" + (kaedah === "qr" ? "DuitNow QR" : "pindahan bank") + "), sila semak MAE",
    "Pesanan: " + id + "\nPakej: " + pakej.nama + " (RM" + pakej.harga + ")\nPembeli: " + nama + " <" + emel + "> " + telefon + "\n"
    + "Kaedah: " + (kaedah === "qr" ? "DuitNow QR" : "Pindahan bank") + "\n"
    + "Pembayar: " + p.nama + "\nBank: " + p.bank + "\nNo. rujukan: " + p.rujukan + "\nMasa bayaran: " + p.masa + "\nNota: " + (p.nota || "-") + "\n\n"
    + "Semak akaun Maybank anda. Jika wang telah masuk, buka Google Sheet dan tukar Status kepada SAH:\n"
    + "https://docs.google.com/spreadsheets/d/" + KONFIG.ID_SHEET + "/edit",
    { name: KONFIG.NAMA_PENGHANTAR });
}

function emelPemilikFpx_(id, nilai) {
  GmailApp.sendEmail(Session.getEffectiveUser().getEmail(),
    "Jualan FPX " + id + ": RM" + nilai[K.JUMLAH - 1] + " (ebook sudah dihantar automatik)",
    "Pesanan " + id + " (" + nilai[K.PAKEJ - 1] + ") dibayar melalui FPX dan disahkan dengan ToyyibPay.\n"
    + "Pembeli: " + String(nilai[K.NAMA - 1]).replace(/^'/, "") + " <" + nilai[K.EMEL - 1] + ">\n"
    + "Ebook telah dihantar secara automatik. Tiada tindakan diperlukan.", { name: KONFIG.NAMA_PENGHANTAR });
}

/* ---------------- Utiliti ---------------- */
function tab_() {
  return SpreadsheetApp.openById(KONFIG.ID_SHEET).getSheetByName(KONFIG.NAMA_TAB);
}
// Cari nombor baris (≥2) yang lajurnya sama dengan nilai; pilihan: lajur Bank Pembayar mesti sama dengan `label`.
function cariBaris_(lajur, nilai, label) {
  const tab = tab_();
  const n = tab.getLastRow() - 1;
  if (n < 1) return 0;
  const data = tab.getRange(2, 1, n, K.DIHANTAR).getValues();
  for (let i = data.length - 1; i >= 0; i--) {
    const v = String(data[i][lajur - 1]).replace(/^'/, "");
    if (v === nilai && (!label || String(data[i][K.P_BANK - 1]).replace(/^'/, "") === label)) return i + 2;
  }
  return 0;
}
function jawab_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function esc_(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function bingkai_(tajuk, isi) {
  return "<div style=\"background:#f6f7f4;font-family:Arial,sans-serif;color:#15201a;padding:24px\"><div style=\"max-width:560px;margin:0 auto\">"
    + "<div style=\"font-size:22px;font-weight:800;margin-bottom:16px\">Bentuk<span style=\"color:#1f8a4c\">Badan</span></div>"
    + "<div style=\"background:#fff;border-radius:16px;padding:24px;border:1px solid #dde3da\"><h1 style=\"font-size:20px;margin:0 0 12px\">"
    + esc_(tajuk) + "</h1>" + isi + "</div></div></div>";
}

/** Uji penghantaran ke e-mel anda sendiri (pilih fungsi ini → Jalankan). */
function ujiHantarKeSayaSendiri() {
  semakFail_();
  hantarEbook_("Ujian", Session.getEffectiveUser().getEmail(), "EBUJIAN", KONFIG.PAKEJ.kombo);
  Logger.log("E-mel ujian dihantar. Semak peti masuk anda.");
}

/** Semak tetapan FPX tanpa membuat bayaran (pilih fungsi ini → Jalankan). */
function semakTetapanFpx() {
  const t = tetapan_();
  Logger.log("Secret key: " + (t.secret ? "ada" : "TIADA") + " · Category code: " + (t.kategori || "TIADA")
    + " · Laman: " + (t.laman || "TIADA") + " · URL web app: " + (ScriptApp.getService().getUrl() || "belum deploy"));
}
