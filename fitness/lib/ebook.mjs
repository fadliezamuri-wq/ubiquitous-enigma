// Katalog ebook dan templat e-mel penghantaran.
import fs from "node:fs";
import path from "node:path";

export const FAIL = {
  resepi: { fail: "BentukBadan-100-Hidangan.pdf", tajuk: "Buku Resepi: 100 Hidangan Malaysia" },
  latihan: { fail: "BentukBadan-Buku-Latihan.pdf", tajuk: "Buku Latihan: 13 Program Bentuk Badan" },
};

// Harga dalam sen. Boleh ditukar melalui .env (EBOOK_HARGA_RESEPI, EBOOK_HARGA_LATIHAN, EBOOK_HARGA_KOMBO).
export function senaraiPakej(env = process.env) {
  const sen = (v, lalai) => Math.round(Number(v || lalai) * 100);
  return {
    resepi: { id: "resepi", nama: "Buku Resepi", buku: ["resepi"], sen: sen(env.EBOOK_HARGA_RESEPI, 29) },
    latihan: { id: "latihan", nama: "Buku Latihan", buku: ["latihan"], sen: sen(env.EBOOK_HARGA_LATIHAN, 29) },
    kombo: { id: "kombo", nama: "Pakej Kombo (2 Buku)", buku: ["resepi", "latihan"], sen: sen(env.EBOOK_HARGA_KOMBO, 49) },
  };
}

export const rm = (sen) => "RM" + (sen / 100).toFixed(2);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function bingkai(tajuk, isi) {
  return `<!doctype html><html><body style="margin:0;background:#f6f7f4;font-family:Arial,sans-serif;color:#15201a">
<div style="max-width:560px;margin:0 auto;padding:32px 20px">
<div style="font-size:22px;font-weight:800;margin-bottom:20px">Bentuk<span style="color:#1f8a4c">Badan</span></div>
<div style="background:#fff;border-radius:16px;padding:28px;border:1px solid #dde3da">
<h1 style="font-size:20px;margin:0 0 12px">${esc(tajuk)}</h1>${isi}</div>
<p style="color:#5d6b62;font-size:12px;margin-top:16px">E-mel ini dihantar kerana anda membuat pesanan di BentukBadan.</p>
</div></body></html>`;
}

// Ebook dilampirkan terus dalam e-mel; pautan muat turun disertakan sebagai sandaran.
export function emelEbook({ nama, idPesanan, pakej, pautan, lampir, dir }) {
  const senarai = pakej.buku.map((b) => FAIL[b]);
  const attachments = lampir
    ? senarai.map((f) => ({ filename: f.fail, content: fs.readFileSync(path.join(dir, f.fail)).toString("base64") }))
    : [];
  const butang = senarai.map((f, i) => `<p style="margin:10px 0"><a href="${esc(pautan[i])}" style="background:#1f8a4c;color:#fff;text-decoration:none;font-weight:700;padding:11px 20px;border-radius:999px;display:inline-block">Muat turun ${esc(f.tajuk)}</a></p>`).join("");
  return {
    subject: `Ebook BentukBadan anda (${idPesanan})`,
    text: `Hai ${nama},\n\nTerima kasih atas pembelian anda (${pakej.nama}, no. pesanan ${idPesanan}).\n`
      + (lampir ? "Ebook anda dilampirkan dalam e-mel ini.\n" : "")
      + `Pautan muat turun (sah 30 hari):\n${senarai.map((f, i) => `- ${f.tajuk}: ${pautan[i]}`).join("\n")}\n\n`
      + "Simpan fail PDF dalam telefon atau komputer anda. Selamat membentuk badan!\n\nPasukan BentukBadan",
    html: bingkai("Terima kasih! Ebook anda dah sampai 📘",
      `<p>Hai ${esc(nama)},</p>
<p>Bayaran anda bagi <b>${esc(pakej.nama)}</b> (no. pesanan <b>${esc(idPesanan)}</b>) telah disahkan.</p>
${lampir ? "<p>Ebook anda <b>dilampirkan dalam e-mel ini</b>. Anda juga boleh muat turun melalui butang di bawah (sah 30 hari):</p>" : "<p>Muat turun ebook anda melalui butang di bawah (sah 30 hari):</p>"}
${butang}
<p style="color:#5d6b62;font-size:14px">Tip: simpan fail PDF dalam telefon (Files / Google Drive) supaya mudah dibuka di dapur atau di gimnasium.</p>`),
    attachments,
  };
}

export function emelPesananDiterima({ nama, idPesanan, pakej }) {
  return {
    subject: `Pesanan ${idPesanan} diterima, sedang disemak`,
    text: `Hai ${nama},\n\nKami telah menerima pesanan anda (${pakej.nama}, ${rm(pakej.sen)}). Bayaran anda sedang disemak. Ebook akan dihantar ke e-mel ini sebaik sahaja bayaran disahkan, biasanya dalam tempoh 24 jam.\n\nPasukan BentukBadan`,
    html: bingkai("Pesanan anda sedang disemak",
      `<p>Hai ${esc(nama)},</p><p>Kami telah menerima pesanan <b>${esc(idPesanan)}</b> (${esc(pakej.nama)}, ${rm(pakej.sen)}).</p>
<p>Bayaran anda sedang disemak. Ebook akan dihantar ke e-mel ini sebaik sahaja bayaran disahkan, <b>biasanya dalam tempoh 24 jam</b>.</p>`),
  };
}

export function emelAdminPesananBaru({ o, pakej, pautanAdmin }) {
  const p = o.pembayar || {};
  return {
    subject: `Pesanan baharu ${o.id}: ${rm(o.sen)} (pindahan bank), sila semak akaun`,
    text: `Pesanan ${o.id}\nPakej: ${pakej.nama} (${rm(o.sen)})\nPembeli: ${o.nama} <${o.emel}> ${o.telefon}\n`
      + `Pembayar: ${p.nama} · Bank: ${p.bank} · Rujukan: ${p.rujukan} · Masa: ${p.masa}\n\nSemak akaun bank anda, kemudian sahkan di ${pautanAdmin}`,
    html: bingkai("Pesanan baharu (pindahan bank)",
      `<p><b>${esc(o.id)}</b> · ${esc(pakej.nama)} · <b>${rm(o.sen)}</b></p>
<p>Pembeli: ${esc(o.nama)} &lt;${esc(o.emel)}&gt; · ${esc(o.telefon)}</p>
<p>Pembayar: <b>${esc(p.nama)}</b><br>Bank: ${esc(p.bank)}<br>No. rujukan: ${esc(p.rujukan)}<br>Masa bayaran: ${esc(p.masa)}</p>
<p>Semak penyata akaun bank anda. Jika wang telah masuk, tekan <b>Sahkan &amp; hantar ebook</b> di halaman admin:</p>
<p><a href="${esc(pautanAdmin)}">${esc(pautanAdmin)}</a></p>`),
  };
}
