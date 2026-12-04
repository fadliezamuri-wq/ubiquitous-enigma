// Jana buku resepi PDF: node fitness/buku/bina.mjs
// Keluaran: fitness/buku/keluaran/BentukBadan-100-Hidangan.pdf (dan .html untuk pratonton)
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { RESEPI } from "./resepi.mjs";
import { RUJUKAN, RUJUKAN_RESEPI, NOTA_NUTRISI } from "./rujukan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "keluaran");
const GAMBAR = path.join(HERE, "gambar");
fs.mkdirSync(OUT, { recursive: true });

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]))
  .replace(/_([^_]+)_/g, "<i>$1</i>"); // _teks_ = istilah asing, dicetak condong
const gambar = fs.existsSync(GAMBAR) ? fs.readdirSync(GAMBAR).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort() : [];
const kulit = gambar.find((f) => f.startsWith("kulit")) || gambar[0];
const dalam = gambar.filter((f) => f !== kulit && !f.startsWith("bab"));
// Foto khusus setiap resepi: gambar/resepi/<nombor>.jpg, kredit dalam gambar/resepi/kredit.json
const DIR_RESEPI = path.join(GAMBAR, "resepi");
const kredit = fs.existsSync(path.join(DIR_RESEPI, "kredit.json")) ? JSON.parse(fs.readFileSync(path.join(DIR_RESEPI, "kredit.json"), "utf8")) : {};
const fotoResepi = (n) => ["jpg", "jpeg", "png", "webp"].map((e) => path.join(DIR_RESEPI, `${n}.${e}`)).find((f) => fs.existsSync(f));
const fotoBab = (no, i) => {
  const f = gambar.find((g) => g.startsWith(`bab${no}.`));
  return f ? src(f) : dalam.length ? src(dalam[(i * 3) % dalam.length]) : null;
};
const src = (f) => f ? pathToFileURL(path.join(GAMBAR, f)).href : null;
const fmt = (n) => n.toLocaleString("ms-MY");

const KATEGORI = [
  ["sarapan", "Sarapan", "Mulakan hari dengan hidangan tinggi protein yang mengenyangkan lebih lama."],
  ["tengah-hari", "Makan Tengah Hari", "Hidangan Malaysia yang mengenyangkan, dengan sukatan nasi yang jelas."],
  ["malam", "Makan Malam", "Hidangan rendah karbohidrat dan tinggi protein bagi membantu pemulihan otot semasa tidur."],
  ["snek", "Snek", "Kudapan tradisional dan moden dalam versi yang lebih sihat untuk dinikmati antara waktu makan."],
];

const jam = `<svg viewBox="0 0 48 48" class="jam" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" stroke-width="3"/>
<path d="M24 11v14l9 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`;

// Foto makanan hanya dipadankan dengan resepi yang sama jenis supaya tidak mengelirukan.
// Resepi lain menggunakan foto umum (orang berotot / bekal makanan sihat) secara bergilir.
const PADANAN = [
  [/^nasi lemak/i, "02.jpg"],
  [/^nasi ayam|^nasi tomato ayam/i, "03.jpg"],
  [/ikan bakar|bawal panggang/i, "05.jpg"],
  [/^sate/i, "06.jpg"],
  [/^udang bakar/i, "09.jpg"],
  [/tuna/i, "12.jpg"],
];
const UMUM = ["01.jpg", "04.jpg", "07.jpg", "08.jpg", "10.jpg", "11.jpg", "13.jpg"].filter((f) => dalam.includes(f));
let giliran = 0;
function pilihGambar(r, nombor) {
  const khusus = fotoResepi(nombor);
  if (khusus) return pathToFileURL(khusus).href;
  const padan = PADANAN.find(([re, f]) => re.test(r.nama) && dalam.includes(f));
  if (padan) return src(padan[1]);
  const senarai = UMUM.length ? UMUM : dalam;
  return senarai.length ? src(senarai[giliran++ % senarai.length]) : null;
}

function halamanResepi(r, nombor) {
  const g = pilihGambar(r, nombor);
  return `<section class="hal resepi">
  <header class="pita"><span>${esc(r.label.toUpperCase())}</span></header>
  <div class="isi">
    <div class="no">RESEPI ${nombor} / ${RESEPI.length}</div>
    <h1><span>${esc(r.nama)}</span></h1>
    <hr>
    <div class="grid">
      <div class="kiri">
        <h2>Bahan-bahan</h2>
        <ul>${r.bahan.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
        <h2>Kalori dan Makronutrien</h2>
        <ul class="makro">
          <li><b>Protein:</b> ${r.protein} g</li>
          <li><b>Karbohidrat:</b> ${r.karbo} g</li>
          <li><b>Lemak:</b> ${r.lemak} g</li>
          <li><b>Jumlah kalori:</b> ${fmt(r.kalori)} kcal</li>
        </ul>
        <div class="masa">${jam}<span>${typeof r.minit === "number" ? `${r.minit} minit` : esc(r.minit)}</span></div>
      </div>
      <figure class="foto">${g ? `<img src="${g}" alt="">` : `<div class="kosong">Gambar</div>`}</figure>
    </div>
    <div class="cara">
      <h2>Cara Penyediaan</h2>
      <ol>${r.cara.map((c) => `<li>${esc(c)}</li>`).join("")}</ol>
    </div>
  </div>
  <footer class="kaki"><span class="logo">Bentuk<em>Badan</em></span><span>${nombor}</span></footer>
</section>`;
}

let n = 0;
const bahagian = KATEGORI.map(([id, label, ayat], i) => {
  const list = RESEPI.filter((r) => r.kategori === id);
  const mula = n + 1;
  const halaman = list.map((r) => halamanResepi(r, ++n)).join("\n");
  return { id, label, ayat, list, mula, akhir: n, halaman, no: i + 1 };
});

const kandungan = bahagian.map((b) => `
  <div class="kand-bah">
    <div class="kand-tajuk"><span>${String(b.no).padStart(2, "0")}</span>${esc(b.label)}<em>Resepi ${b.mula}–${b.akhir}</em></div>
    <ol start="${b.mula}">${b.list.map((r) => `<li><span>${esc(r.nama)}</span><i>${fmt(r.kalori)} kcal · ${r.protein} g protein</i></li>`).join("")}</ol>
  </div>`).join("");

const contoh = [0, 25, 83, 53]; // sarapan 1, tengah hari 26, snek 84, malam 54

const html = `<!doctype html>
<html lang="ms"><head><meta charset="utf-8">
<title>BentukBadan: 100 Hidangan Turun Lemak, Bina Otot</title>
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Kalam:wght@700&family=Montserrat:wght@500;600;700&display=block" rel="stylesheet">
<style>
  @page { size: A4; margin: 0; }
  :root { --kuning: #ffd523; --hitam: #1d1a1a; --hijau: #1f8a4c; --kelabu: #5d6b62; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Montserrat, sans-serif; color: var(--hitam); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .hal { width: 210mm; height: 297mm; position: relative; overflow: hidden; page-break-after: always; background: #fff; }
  h1, .pita, .tajuk-kulit, .bab h1 { font-family: "Archivo Black", sans-serif; }

  /* Kulit */
  .kulit { display: flex; flex-direction: column; }
  .kulit .atas { background: var(--kuning); padding: 14mm 14mm 10mm; text-align: center; }
  .kulit .logo { font-size: 15pt; }
  .kulit .sub { font-family: "Archivo Black"; font-size: 15pt; line-height: 1.25; margin: 7mm 0 4mm; }
  .tajuk-kulit { font-size: 46pt; line-height: 1; letter-spacing: -.01em; }
  .kulit .gambar { flex: 1; margin-top: 3mm; background: #ddd center/cover no-repeat; }
  .kulit .bawah { background: var(--hitam); color: #fff; text-align: center; padding: 12mm; font-family: "Archivo Black"; font-size: 17pt; letter-spacing: .02em; }
  .logo { font-family: "Archivo Black"; letter-spacing: -.01em; }
  .logo em { font-style: normal; color: var(--hijau); }

  /* Pengenalan & kandungan */
  .teks { padding: 18mm 18mm 16mm; }
  .teks h1 { font-size: 30pt; margin: 0 0 6mm; line-height: 1.05; }
  .teks p, .teks li { font-size: 10.5pt; line-height: 1.6; }
  .teks h2 { font-family: Kalam, cursive; font-size: 19pt; margin: 7mm 0 2mm; }
  .kotak { background: var(--kuning); padding: 6mm 7mm; margin-top: 6mm; }
  .kotak p { margin: 0; }
  .kand { padding: 14mm 16mm; }
  .kand h1 { font-size: 26pt; margin: 0 0 4mm; }
  .kand-grid { columns: 2; column-gap: 8mm; }
  .kand-bah { break-inside: avoid-column; margin-bottom: 3mm; }
  .kand-tajuk { font-family: "Archivo Black"; font-size: 10pt; background: var(--kuning); padding: 1.5mm 2.5mm; display: flex; gap: 2mm; align-items: baseline; }
  .kand-tajuk em { margin-left: auto; font-family: Montserrat; font-style: normal; font-size: 7pt; font-weight: 600; }
  .kand ol { margin: 1.5mm 0 0; padding-left: 7mm; }
  .kand li { font-size: 7.2pt; line-height: 1.35; padding: .35mm 0; }
  .kand li span { font-weight: 600; }
  .kand li i { font-style: normal; color: var(--kelabu); margin-left: 1.5mm; font-size: 6.5pt; }

  /* Pembahagi bab */
  .bab { background: var(--hitam); color: #fff; display: flex; flex-direction: column; justify-content: flex-end; padding: 22mm 18mm; }
  .bab .gambar { position: absolute; inset: 0; background: center/cover no-repeat; opacity: .45; }
  .bab > * { position: relative; }
  .bab .bil { font-family: "Archivo Black"; font-size: 80pt; color: var(--kuning); line-height: 1; }
  .bab h1 { font-size: 46pt; margin: 2mm 0 4mm; line-height: 1; }
  .bab p { font-size: 13pt; max-width: 140mm; margin: 0; }

  /* Halaman resepi */
  .pita { background: var(--kuning); height: 36mm; display: grid; place-items: center; font-size: 30pt; letter-spacing: .01em; }
  .isi { padding: 8mm 13mm 0; }
  .no { font-size: 8pt; font-weight: 700; color: var(--kelabu); letter-spacing: .08em; }
  .resepi h1 { font-size: 27pt; line-height: 1.05; margin: 2mm 0 0; text-transform: uppercase; min-height: 20mm; display: flex; align-items: flex-end; }
  hr { border: 0; border-top: 1px solid var(--hitam); width: 82%; margin: 6mm 0 6mm; }
  .grid { display: grid; grid-template-columns: 1fr 87mm; gap: 6mm; }
  .resepi h2 { font-family: Kalam, cursive; font-size: 20pt; margin: 0 0 2mm; font-weight: 700; }
  .kiri ul { margin: 0 0 7mm; padding-left: 5mm; }
  .kiri li { font-size: 9.3pt; font-weight: 600; line-height: 1.45; margin-bottom: 1mm; }
  .makro li { font-weight: 500; }
  .masa { display: flex; align-items: center; gap: 4mm; font-family: Kalam, cursive; font-size: 21pt; font-weight: 700; }
  .jam { width: 16mm; height: 16mm; }
  .foto { margin: 0; border: 1px solid var(--hitam); height: 118mm; background: #eee; }
  .foto img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .kosong { height: 100%; display: grid; place-items: center; color: #999; }
  .cara { margin-top: 7mm; background: #faf6e1; padding: 5mm 7mm; }
  .cara h2 { font-size: 17pt !important; }
  .cara ol { margin: 0; padding-left: 5mm; }
  .cara li { font-size: 9.3pt; line-height: 1.5; margin-bottom: 1mm; }
  .kaki { position: absolute; bottom: 7mm; left: 13mm; right: 13mm; display: flex; justify-content: space-between; align-items: center; font-size: 9pt; font-weight: 700; }
  .kaki .logo { font-size: 11pt; }

  .kredit-senarai { columns: 2; column-gap: 8mm; padding-left: 7mm; margin: 4mm 0 0; }
  .kredit-senarai li { font-size: 6.3pt !important; line-height: 1.3 !important; margin-bottom: .6mm; break-inside: avoid; word-break: break-all; }
  .kredit { padding: 14mm 14mm; }
  .rujukan-senarai { padding-left: 6mm; margin: 3mm 0 0; }
  .rujukan-senarai li { font-size: 9pt !important; line-height: 1.45 !important; margin-bottom: 2.5mm; }
  .kredit h1 { font-size: 22pt !important; }
  @media screen { body { background: #888; } .hal { margin: 10px auto; box-shadow: 0 4px 20px rgba(0,0,0,.3); } }
</style></head><body>

<section class="hal kulit">
  <div class="atas">
    <div class="logo">Bentuk<em>Badan</em></div>
    <div class="sub">100 HIDANGAN MALAYSIA TINGGI PROTEIN UNTUK MENURUNKAN LEMAK DAN MEMBINA OTOT</div>
    <div class="tajuk-kulit">BUKU RESEPI</div>
  </div>
  <div class="gambar" style="${kulit ? `background-image:url('${src(kulit)}')` : ""}"></div>
  <div class="bawah">OLEH PASUKAN BENTUKBADAN</div>
</section>

<section class="hal teks">
  <h1>Cara Menggunakan Buku Ini</h1>
  <p>Buku ini menghimpunkan 100 resepi masakan Malaysia yang telah diubah suai supaya tinggi protein dan sederhana kalori. Setiap resepi dilengkapi senarai bahan, nilai kalori dan makronutrien, tempoh penyediaan serta cara penyediaan langkah demi langkah.</p>
  <h2>Untuk menurunkan lemak</h2>
  <p>Ambil makanan sebanyak 300 hingga 500 kcal di bawah keperluan tenaga harian anda (TDEE). Pilih tiga hidangan dan satu snek daripada buku ini yang jumlah kalorinya hampir dengan sasaran anda. Utamakan protein, iaitu sebanyak 1.8 hingga 2.2 g bagi setiap kilogram berat badan.</p>
  <h2>Untuk membina otot</h2>
  <p>Ambil makanan sebanyak 200 hingga 300 kcal melebihi TDEE anda dan lakukan latihan bebanan sekurang-kurangnya tiga kali seminggu. Tambahkan satu snek atau besarkan sukatan nasi untuk mencapai sasaran kalori.</p>
  <h2>Cara membaca nilai nutrisi</h2>
  <p>Semua nilai adalah bagi <b>satu hidangan</b> dan merupakan anggaran berdasarkan sukatan bahan yang disenaraikan. Jenama bahan dan kaedah memasak boleh mengubah nilai sebenar. Gunakan penimbang dapur untuk mendapatkan sukatan yang lebih tepat.</p>
  <div class="kotak"><p><b>Contoh menu sehari untuk menurunkan lemak:</b> ${contoh.map((i) => `${esc(RESEPI[i].label)} resepi ${i + 1} (${fmt(RESEPI[i].kalori)} kcal)`).join(" + ")} = <b>${fmt(contoh.reduce((t, i) => t + RESEPI[i].kalori, 0))} kcal</b>, dengan protein sebanyak ${contoh.reduce((t, i) => t + RESEPI[i].protein, 0)} g.</p></div>
  <p style="margin-top:8mm;font-size:8.5pt;color:#5d6b62">Penafian: Kandungan buku ini bertujuan untuk pendidikan dan tidak menggantikan nasihat perubatan. Dapatkan nasihat doktor atau pakar dietetik sebelum membuat perubahan besar terhadap pemakanan anda, terutamanya jika anda menghidap penyakit kronik, sedang hamil atau menyusukan anak. Foto dalam buku ini diperoleh daripada Wikimedia Commons dan Pexels.com, dan digunakan di bawah lesen masing-masing seperti yang disenaraikan dalam halaman Kredit Foto. Individu dalam foto tidak mempunyai sebarang kaitan dengan BentukBadan dan tidak menyokong produk ini. Foto ialah hiasan semata-mata dan mungkin berbeza daripada hidangan versi sihat dalam buku ini.</p>
</section>

<section class="hal kand">
  <h1>Kandungan</h1>
  <div class="kand-grid">${kandungan}</div>
</section>

${bahagian.map((b, i) => `
<section class="hal bab">
  <div class="gambar" style="${fotoBab(b.no, i) ? `background-image:url('${fotoBab(b.no, i)}')` : ""}"></div>
  <div class="bil">${String(b.no).padStart(2, "0")}</div>
  <h1>${esc(b.label.toUpperCase())}</h1>
  <p>${esc(b.ayat)} ${b.list.length} resepi.</p>
</section>
${b.halaman}`).join("\n")}

${(() => {
  const e = Object.entries(kredit).sort((a, b) => a[0] - b[0]);
  const SAIZ = 50;
  const muka = [];
  for (let i = 0; i < e.length; i += SAIZ) muka.push(e.slice(i, i + SAIZ));
  return muka.map((bah, i) => `
<section class="hal teks kredit">
  <h1>Kredit Foto${muka.length > 1 ? ` (${i + 1}/${muka.length})` : ""}</h1>
  ${i === 0 ? `<p style="font-size:8.5pt">Foto resepi diperoleh daripada Wikimedia Commons dan digunakan di bawah lesen yang dinyatakan. Foto lain diperoleh daripada Pexels.com di bawah Lesen Pexels. Foto ialah hiasan semata-mata dan mungkin berbeza daripada hidangan versi sihat dalam buku ini.</p>` : ""}
  <ol class="kredit-senarai">${bah.map(([n, k]) => `<li value="${n}"><b>${esc(RESEPI[n - 1].nama)}</b>: ${esc(k.artist)}, ${esc(k.license)}${k.page ? `, ${esc(decodeURI(k.page).replace(/^https?:\/\//, ""))}` : ""}</li>`).join("")}</ol>
</section>`).join("");
})()}

<section class="hal teks kredit">
  <h1>Rujukan</h1>
  <p style="font-size:9pt">${esc(NOTA_NUTRISI)}</p>
  <p style="font-size:9pt">Panduan pemakanan dalam buku ini disusun berdasarkan kajian dan sumber berikut:</p>
  <ol class="rujukan-senarai">${RUJUKAN_RESEPI.map((k) => `<li><b>${esc(RUJUKAN[k][0])}.</b> ${esc(RUJUKAN[k][1])}</li>`).join("")}</ol>
</section>
</body></html>`;

const htmlPath = path.join(OUT, "buku.html");
fs.writeFileSync(htmlPath, html);

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
const pdfPath = path.join(OUT, "BentukBadan-100-Hidangan.pdf");
await page.pdf({ path: pdfPath, format: "A4", printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log(`Siap: ${pdfPath} (${(fs.statSync(pdfPath).size / 1e6).toFixed(1)} MB), ${RESEPI.length} resepi, ${gambar.length} gambar`);
