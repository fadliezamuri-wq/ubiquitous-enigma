/**
 * BentukBadan: penerima pesanan ebook + penghantar ebook (percuma, guna akaun Google sendiri).
 *
 * Cara pasang (sekali sahaja), rujuk PANDUAN-PERCUMA.md:
 *  1. Buka Google Sheet "Pesanan Ebook BentukBadan" → Sambungan (Extensions) → Apps Script.
 *  2. Padam kod sedia ada, tampal SEMUA kod ini, tekan Simpan.
 *  3. Pilih fungsi "pasang" di bar atas → Jalankan (Run) → benarkan akses.
 *  4. Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone → Deploy.
 *     Salin URL web app dan masukkan ke dalam jualan/config.js.
 *
 * Aliran kerja:
 *  - Pembeli isi borang di laman jualan → baris baharu dalam Sheet (Status: MENUNGGU SEMAKAN).
 *  - Anda semak akaun Maybank. Jika wang masuk, tukar Status kepada SAH → ebook dihantar automatik.
 *  - HANTAR SEMULA = hantar ebook sekali lagi.  DITOLAK = tiada tindakan.
 */

const KONFIG = {
  ID_SHEET: "1TEjJYrIsE8cKUw80CZdJCnVaCzpdRn6-U0vztgKEgW4",
  NAMA_TAB: "Pesanan",
  // ID fail PDF dalam Google Drive (folder "BentukBadan Ebook")
  FAIL: {
    resepi: "1djRm0k-9Ahxeo5g57H3ujBcfQ9DYlpVc", // BentukBadan-100-Hidangan.pdf
    latihan: "1sVpL_zgSN78mk66d0UWChVs_dRBLVrJ5", // BentukBadan-Buku-Latihan.pdf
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
};

// Lajur (1 = A)
const K = { TARIKH: 1, ID: 2, NAMA: 3, EMEL: 4, TELEFON: 5, PAKEJ: 6, JUMLAH: 7, P_NAMA: 8, P_BANK: 9, P_RUJUKAN: 10, P_MASA: 11, NOTA: 12, STATUS: 13, DIHANTAR: 14 };

/* ---------------- Pemasangan ---------------- */
function pasang() {
  const ss = SpreadsheetApp.openById(KONFIG.ID_SHEET);
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("semasaSuntingan").forSpreadsheet(ss).onEdit().create();
  // Sentuh perkhidmatan supaya kebenaran diminta sekali gus.
  semakFail_();
  GmailApp.getAliases();
  Logger.log("Siap dipasang. Kuota e-mel berbaki hari ini: " + MailApp.getRemainingDailyQuota());
}

function semakFail_() {
  Object.keys(KONFIG.FAIL).forEach((b) => {
    const id = KONFIG.FAIL[b];
    if (!id || id.indexOf("ISI_") === 0) throw new Error("ID fail bagi '" + b + "' belum diisi dalam KONFIG.FAIL.");
    DriveApp.getFileById(id).getName();
  });
}

/* ---------------- Terima pesanan daripada laman jualan ---------------- */
function doGet() {
  return jawab_({ ok: true, mesej: "Penerima pesanan BentukBadan aktif." });
}

function doPost(e) {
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
    const p = d.pembayar || {};
    const ralat = (m) => jawab_({ ok: false, ralat: m });

    if (nama.length < 2) return ralat("Sila isi nama penuh.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emel)) return ralat("Alamat e-mel tidak sah. Ebook akan dihantar ke e-mel ini.");
    if (!/^\+?\d{9,15}$/.test(telefon)) return ralat("Nombor telefon tidak sah (contoh 0123456789).");
    if (!pakej) return ralat("Sila pilih pakej.");
    if (teks(p.nama, 80).length < 2) return ralat("Sila isi nama pemilik akaun yang membuat bayaran.");
    if (teks(p.bank, 60).length < 2) return ralat("Sila pilih bank yang digunakan untuk membayar.");
    if (teks(p.rujukan, 60).length < 3) return ralat("Sila isi nombor rujukan transaksi daripada resit bank.");
    if (!teks(p.masa, 40)) return ralat("Sila isi tarikh dan masa bayaran.");

    const id = /^EB[A-Z0-9]{6,16}$/.test(d.id || "") ? d.id : "EB" + Date.now().toString(36).toUpperCase();
    const tab = tab_();
    // Elak pesanan berganda jika borang dihantar dua kali.
    const sedia = tab.getRange(2, K.ID, Math.max(tab.getLastRow() - 1, 1), 1).getValues().flat();
    if (sedia.indexOf(id) !== -1) return jawab_({ ok: true, id: id });

    // Awalan ' supaya Sheet tidak menukar teks kepada formula atau nombor.
    const t = (v) => "'" + v;
    tab.appendRow([new Date(), id, t(nama), emel, t(telefon), pakej.nama, pakej.harga,
      t(teks(p.nama, 80)), t(teks(p.bank, 60)), t(teks(p.rujukan, 60)), t(teks(p.masa, 40)), t(teks(p.nota, 200)),
      "MENUNGGU SEMAKAN", ""]);

    emelPembeliDiterima_(nama, emel, id, pakej);
    emelPemilik_(id, nama, emel, telefon, pakej, p);
    return jawab_({ ok: true, id: id });
  } catch (err) {
    console.error(err);
    return jawab_({ ok: false, ralat: "Ralat sistem. Sila cuba lagi atau hubungi kami melalui WhatsApp." });
  } finally {
    try { kunci.releaseLock(); } catch (x) {}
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
    hantarEbook_(String(nilai[K.NAMA - 1]), String(nilai[K.EMEL - 1]), String(nilai[K.ID - 1]), pakej);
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

function emelPemilik_(id, nama, emel, telefon, pakej, p) {
  const pemilik = Session.getEffectiveUser().getEmail();
  GmailApp.sendEmail(pemilik, "Pesanan baharu " + id + ": RM" + pakej.harga + ", sila semak akaun Maybank",
    "Pesanan: " + id + "\nPakej: " + pakej.nama + " (RM" + pakej.harga + ")\nPembeli: " + nama + " <" + emel + "> " + telefon + "\n"
    + "Pembayar: " + p.nama + "\nBank: " + p.bank + "\nNo. rujukan: " + p.rujukan + "\nMasa bayaran: " + p.masa + "\nNota: " + (p.nota || "-") + "\n\n"
    + "Semak akaun Maybank anda. Jika wang telah masuk, buka Google Sheet dan tukar Status kepada SAH:\n"
    + "https://docs.google.com/spreadsheets/d/" + KONFIG.ID_SHEET + "/edit",
    { name: KONFIG.NAMA_PENGHANTAR });
}

/* ---------------- Utiliti ---------------- */
function tab_() {
  return SpreadsheetApp.openById(KONFIG.ID_SHEET).getSheetByName(KONFIG.NAMA_TAB);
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
