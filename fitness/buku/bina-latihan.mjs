// Jana buku latihan PDF: node fitness/buku/bina-latihan.mjs
// Keluaran: fitness/buku/keluaran/BentukBadan-Buku-Latihan.pdf (dan latihan.html untuk pratonton)
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PROGRAM } from "./latihan/program.mjs";
import { SENAMAN, KUMPULAN } from "./latihan/senaman.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "keluaran");
const GAMBAR = path.join(HERE, "gambar");
fs.mkdirSync(OUT, { recursive: true });

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const foto = (f) => (fs.existsSync(path.join(GAMBAR, f)) ? pathToFileURL(path.join(GAMBAR, f)).href : null);
const dua = (n) => String(n).padStart(2, "0");
const HARI = ["Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu", "Ahad"];

// Semak setiap senaman dalam program wujud dalam pustaka supaya pembaca boleh merujuk cara melakukannya.
const pustaka = new Map(SENAMAN.map((s, i) => [s.nama, { ...s, no: i + 1 }]));
const hilang = PROGRAM.flatMap((p) => p.hari.flatMap((h) => h.senaman.map(([n]) => n))).filter((n) => !pustaka.has(n));
if (hilang.length) throw new Error("Senaman tiada dalam pustaka: " + [...new Set(hilang)].join(", "));
for (const p of PROGRAM) {
  if (p.jadual.length !== 7) throw new Error(`Jadual ${p.id} mesti 7 hari`);
  const sesi = new Set(p.hari.map((h) => h.tajuk));
  for (const j of p.jadual) for (const bah of j.split(" + ")) {
    const t = bah.replace(/ \(pilihan\)$/, "");
    if (!sesi.has(t) && !/^(Rehat|Kardio Santai|Jalan \d+ min)$/.test(t)) throw new Error(`Jadual ${p.id}: "${j}" tiada dalam senarai hari`);
  }
}

let muka = 0;
const kaki = () => `<footer class="kaki"><span class="logo">Bentuk<em>Badan</em></span><span>${++muka}</span></footer>`;
const hal = (kelas, isi, tanpaKaki = false) => { const k = tanpaKaki ? (++muka, "") : kaki(); return `<section class="hal ${kelas}">${isi}${k}</section>`; };

// Fasa umum bagi setiap program: belajar teknik, progresi, minggu ringan (deload), penilaian.
function fasa(m) {
  const tengah = Math.floor(m / 2);
  return [
    ["Minggu 1–2", "Asas", "Beban ringan, 3 hingga 4 ulangan berbaki. Belajar teknik dan catat beban permulaan."],
    [`Minggu 3–${tengah}`, "Progresi", "Tambah beban atau ulangan setiap minggu. Henti set dengan 1 hingga 2 ulangan berbaki."],
    [`Minggu ${tengah + 1}${tengah + 2 <= m - 1 ? `, ${tengah + 2}–${m - 1}` : ""}`, "Deload, kemudian sambung", `Minggu ${tengah + 1}: separuh bilangan set untuk pemulihan. Selepas itu sambung progresi.`],
    [`Minggu ${m}`, "Nilai semula", "Ukur badan dan ambil gambar. Ulang program dengan beban baharu atau pilih program seterusnya."],
  ];
}

function halamanProgram(p, i) {
  const ringkas = hal("prog", `
  <header class="pita-prog"><span class="pno">${dua(i + 1)}</span><div><div class="plabel">PROGRAM ${i + 1} / ${PROGRAM.length}</div><h1>${esc(p.nama)}</h1></div></header>
  <div class="isi">
    <p class="tagline">${esc(p.tagline)}</p>
    <div class="fakta">
      <div><b>Sesuai untuk</b>${esc(p.untuk)}</div>
      <div><b>Tahap</b>${esc(p.tahap)}</div>
      <div><b>Kekerapan</b>${esc(p.kekerapan)}</div>
      <div><b>Masa setiap sesi</b>${esc(p.tempoh)}</div>
      <div><b>Tempoh program</b>${p.minggu} minggu</div>
    </div>
    <h2>Jadual Mingguan</h2>
    <div class="minggu">${p.jadual.map((j, d) => `<div class="${/^Rehat/.test(j) ? "rehat" : /Kardio|Jalan/.test(j) ? "kardio" : "latih"}"><i>${HARI[d]}</i><span>${esc(j)}</span></div>`).join("")}</div>
    <p class="kecil">Hari boleh dianjak mengikut kesesuaian, asalkan ada sekurang-kurangnya satu hari rehat antara sesi yang melatih otot yang sama.</p>
    <div class="dua">
      <div><h2>Pemakanan</h2><p>${esc(p.pemakanan)}</p></div>
      <div><h2>Kardio &amp; Langkah</h2><p>${esc(p.kardio)}</p></div>
    </div>
    <h2>Cara Maju (Progresi)</h2>
    <p>${esc(p.progresi)}</p>
    <div class="kotak">${p.nota.map((n) => `<p>${esc(n)}</p>`).join("")}</div>
    <h2>Fasa Program</h2>
    <div class="fasa">${fasa(p.minggu).map(([m, t, d]) => `<div><i>${esc(m)}</i><b>${esc(t)}</b><span>${esc(d)}</span></div>`).join("")}</div>
  </div>`);

  const kad = p.hari.map((h) => `
    <div class="hari">
      <div class="hari-tajuk"><b>${esc(h.tajuk)}</b><span>${esc(h.fokus)}</span></div>
      <table>
        <thead><tr><th>Senaman</th><th>Set</th><th>Ulangan</th><th>Rehat</th></tr></thead>
        <tbody>${h.senaman.map(([n, set, ul, re]) => `<tr><td>${esc(n)}<small>Rujuk no. ${pustaka.get(n).no}</small></td><td>${set}</td><td>${esc(ul)}</td><td>${esc(re)}</td></tr>`).join("")}</tbody>
      </table>
    </div>`).join("");
  const sesi = hal("prog", `
  <header class="pita-kecil"><span>${dua(i + 1)} · ${esc(p.nama.toUpperCase())}</span><em>SESI LATIHAN</em></header>
  <div class="isi">
    <div class="hari-grid n${p.hari.length}">${kad}</div>
    <p class="kecil">Sebelum setiap sesi, lakukan Rutin Memanaskan Badan (halaman 4). Set memanaskan badan dengan beban ringan tidak dikira dalam bilangan set di atas.
    <b>s/k</b> = setiap kaki atau sisi. <b>maks</b> = sebanyak mungkin dengan teknik yang baik.</p>
  </div>`);
  return ringkas + sesi;
}

function kadSenaman(s) {
  return `<article class="sen">
    <div class="sen-no">${dua(s.no)}</div>
    <h3>${esc(s.nama)}</h3>
    <div class="en">${esc(s.en)}</div>
    <div class="cip"><span>🎯 ${esc(s.otot)}</span><span>🏋 ${esc(s.alat)}</span></div>
    <ol>${s.langkah.map((l) => `<li>${esc(l)}</li>`).join("")}</ol>
    <div class="silap"><b>Elakkan:</b> ${s.silap.map(esc).join("; ")}.</div>
    <div class="var"><span><b>Lebih mudah:</b> ${esc(s.mudah)}</span><span><b>Lebih sukar:</b> ${esc(s.sukar)}</span></div>
  </article>`;
}

const PER = 6; // kad senaman setiap halaman
const pustakaHal = () => KUMPULAN.map(([k, label]) => {
  const list = [...pustaka.values()].filter((s) => s.k === k);
  const halaman = [];
  for (let i = 0; i < list.length; i += PER) {
    halaman.push(hal("pust", `
  <header class="pita-kecil"><span>PUSTAKA SENAMAN</span><em>${esc(label.toUpperCase())}</em></header>
  <div class="sen-grid">${list.slice(i, i + PER).map(kadSenaman).join("")}</div>`));
  }
  return halaman.join("");
}).join("");

function bab(no, tajuk, ayat, gambar) {
  const g = foto(gambar);
  return hal("bab", `<div class="gambar" style="${g ? `background-image:url('${g}')` : ""}"></div>
  <div class="bil">${dua(no)}</div><h1>${esc(tajuk)}</h1><p>${esc(ayat)}</p>`, true);
}

const PILIH = [
  ["Mahu kurus / turun berat badan", 1],
  ["Mahu badan sado dan otot besar", 2],
  ["Baru mula, mahu turun lemak dan naik otot", 3],
  ["Mahu perut rata dan pinggang kecil", 4],
  ["Mahu bahu dan belakang lebar (bentuk V)", 5],
  ["Mahu dada bidang dan lengan besar", 6],
  ["Mahu punggung dan paha berbentuk", 7],
  ["Wanita, mahu badan langsing dan tegang", 8],
  ["Mahu lebih kuat dan tegap", 9],
  ["Kurus, susah naik berat badan", 10],
  ["Tiada gim, bersenam di rumah", 11],
  ["Main sukan, mahu stamina dan kecergasan", 12],
  ["Tidak pernah bersenam atau berumur 40+", 13],
];

// Halaman hadapan dibina dahulu supaya nombor halaman betul.
const kulit = foto("bab1.jpg") || foto("kulit.jpg");
const hKulit = hal("kulit", `
  <div class="atas">
    <div class="logo">Bentuk<em>Badan</em></div>
    <div class="sub">${PROGRAM.length} PROGRAM UNTUK SETIAP TARGET BENTUK BADAN: TURUN LEMAK, SADO, PERUT RATA, BENTUK V, PUNGGUNG &amp; LAIN-LAIN</div>
    <div class="tajuk-kulit">BUKU LATIHAN</div>
  </div>
  <div class="gambar" style="${kulit ? `background-image:url('${kulit}')` : ""}"></div>
  <div class="bawah">OLEH PASUKAN BENTUKBADAN</div>`, true);

const hPilih = hal("teks", `
  <h1>Pilih Program Anda</h1>
  <p>Buku ini mengandungi ${PROGRAM.length} program latihan lengkap dan ${SENAMAN.length} senaman dengan cara melakukannya. Pilih <b>satu</b> program yang paling hampir dengan matlamat utama anda dan ikutinya sehingga tamat sebelum bertukar.</p>
  <table class="pilih">
    <thead><tr><th>Matlamat saya…</th><th>Program</th><th>Hari/minggu</th><th>Tahap</th></tr></thead>
    <tbody>${PILIH.map(([m, n]) => { const p = PROGRAM[n - 1]; return `<tr><td>${esc(m)}</td><td><b>${dua(n)}</b> ${esc(p.nama)}</td><td>${esc(p.kekerapan.match(/^\d+( hingga \d+)?/)[0].replace(" hingga ", "–"))}</td><td>${esc(p.tahap)}</td></tr>`; }).join("")}</tbody>
  </table>
  <div class="kotak"><p><b>Tidak pasti?</b> Jika anda baru bermula, pilih program 3 (Rekomposisi Badan) atau 13 (Pemula Mutlak). Selepas 8 hingga 16 minggu, beralih kepada program yang lebih khusus.</p></div>`);

const hAsas = hal("teks", `
  <h1>Asas Latihan</h1>
  <div class="istilah">
    <div><b>Ulangan (rep)</b>Satu pergerakan lengkap, contohnya turun dan naik sekali dalam squat.</div>
    <div><b>Set</b>Sekumpulan ulangan tanpa henti. "3 × 10" bermaksud 3 set, setiap set 10 ulangan.</div>
    <div><b>Rehat</b>Masa berehat antara set. Senaman berat perlukan rehat lebih lama.</div>
    <div><b>RIR</b><i>Reps in reserve</i>: bilangan ulangan yang masih boleh dibuat di akhir set. Sasarkan 1 hingga 3.</div>
    <div><b>Julat ulangan</b>"8–10" bermaksud pilih beban yang membolehkan 8 hingga 10 ulangan dengan teknik yang baik.</div>
    <div><b>Deload</b>Minggu ringan (beban atau set dikurangkan separuh) untuk membiarkan badan pulih.</div>
  </div>
  <h2>Bebanan progresif</h2>
  <p>Otot hanya berubah jika diberi cabaran yang semakin meningkat. Catat beban dan ulangan setiap sesi dalam Log Latihan di belakang buku ini. Apabila semua set mencapai had atas julat ulangan, tambah beban sedikit pada sesi berikutnya.</p>
  <h2>Teknik dahulu, beban kemudian</h2>
  <p>Mulakan dengan beban yang terasa terlalu ringan untuk 1 hingga 2 minggu pertama sambil belajar teknik daripada Pustaka Senaman. Rakam video diri sendiri dari sisi untuk menyemak postur.</p>
  <h2>Pemulihan</h2>
  <p>Otot membesar semasa berehat, bukan semasa bersenam. Tidur 7 hingga 9 jam, makan protein yang cukup (rujuk buku resepi BentukBadan) dan minum air sekurang-kurangnya 2 liter sehari. Sakit otot 1 hingga 2 hari selepas bersenam adalah normal; sakit sendi yang tajam tidak normal, jadi berhenti dan dapatkan nasihat.</p>
  <h2>Bulan puasa</h2>
  <p>Kurangkan isipadu kepada 2 set setiap senaman dan bersenam selepas berbuka atau selepas tarawih. Utamakan protein ketika sahur dan berbuka.</p>`);

const hPanas = hal("teks", `
  <h1>Memanaskan &amp; Menyejukkan Badan</h1>
  <h2>Rutin memanaskan badan (8 minit)</h2>
  <ol class="rutin">
    <li><b>2 minit</b> kardio ringan: berjalan laju, basikal statik atau Jumping Jack perlahan.</li>
    <li><b>10 ×</b> putaran bahu ke hadapan dan ke belakang.</li>
    <li><b>10 ×</b> hayunan kaki ke hadapan dan ke sisi (setiap kaki).</li>
    <li><b>10 ×</b> Squat Badan perlahan dengan julat penuh.</li>
    <li><b>10 ×</b> Glute Bridge.</li>
    <li><b>8 ×</b> Tekan Tubi (atau di atas meja).</li>
    <li><b>2 hingga 3 set ringan</b> bagi senaman pertama: 50% beban × 8, kemudian 75% beban × 4.</li>
  </ol>
  <h2>Rutin menyejukkan badan (5 minit)</h2>
  <ol class="rutin">
    <li><b>30 saat</b> regangan paha hadapan (berdiri, tarik kaki ke punggung), setiap kaki.</li>
    <li><b>30 saat</b> regangan hamstring (duduk, capai hujung kaki).</li>
    <li><b>30 saat</b> regangan dada di bingkai pintu.</li>
    <li><b>30 saat</b> regangan lat (pegang tiang, tolak punggung ke belakang).</li>
    <li><b>1 minit</b> pernafasan perlahan sambil berbaring: tarik 4 saat, hembus 6 saat.</li>
  </ol>
  <h2>Langkah harian &amp; kardio</h2>
  <p>Langkah harian ialah cara paling mudah untuk membakar kalori tambahan tanpa mengganggu pemulihan otot. Gunakan telefon atau jam pintar untuk mengira langkah. Kardio Santai (LISS) membantu pembakaran lemak dan kesihatan jantung; Kardio Selang (HIIT) menjimatkan masa tetapi lebih memenatkan, jadi hadkan kepada 1 hingga 2 sesi seminggu.</p>
  <div class="kotak"><p><b>Tanda untuk berhenti serta-merta:</b> sakit dada, pening teruk, sesak nafas luar biasa, atau sakit sendi yang tajam. Dapatkan rawatan perubatan.</p></div>`);

// Nombor halaman bagi kandungan: kira berdasarkan susunan tetap di bawah.
const mulaProgram = muka + 2 /* kandungan + bab */ + 1;
const mulaPustaka = mulaProgram + PROGRAM.length * 2 + 1;
const bilPustaka = KUMPULAN.reduce((t, [k]) => t + Math.ceil(SENAMAN.filter((s) => s.k === k).length / PER), 0);
const mulaLog = mulaPustaka + bilPustaka + 1;

const hKand = hal("teks kand", `
  <h1>Kandungan</h1>
  <div class="kand-bah"><div class="kand-tajuk"><span>01</span>Program Latihan<em>hlm. ${mulaProgram}</em></div>
    <ol>${PROGRAM.map((p, i) => `<li><span>${esc(p.nama)}</span><i>${esc(p.kekerapan.split(" (")[0])} · hlm. ${mulaProgram + i * 2}</i></li>`).join("")}</ol></div>
  <div class="kand-bah"><div class="kand-tajuk"><span>02</span>Pustaka Senaman<em>hlm. ${mulaPustaka}</em></div>
    <ol>${KUMPULAN.map(([k, l]) => `<li><span>${esc(l)}</span><i>${SENAMAN.filter((s) => s.k === k).length} senaman</i></li>`).join("")}</ol></div>
  <div class="kand-bah"><div class="kand-tajuk"><span>03</span>Log &amp; Rekod<em>hlm. ${mulaLog}</em></div>
    <ol><li><span>Log Latihan</span></li><li><span>Rekod Ukuran Badan</span></li><li><span>Penafian &amp; Kredit Foto</span></li></ol></div>`);

const hBab1 = bab(1, "PROGRAM LATIHAN", `${PROGRAM.length} program mengikut target bentuk badan. Setiap program mengandungi jadual mingguan, panduan pemakanan dan sesi latihan lengkap.`, "01.jpg");
const hProg = PROGRAM.map(halamanProgram).join("");
const hBab2 = bab(2, "PUSTAKA SENAMAN", `${SENAMAN.length} senaman dengan langkah, kesilapan biasa, dan versi lebih mudah atau lebih sukar.`, "04.jpg");
const hPust = pustakaHal();
const hBab3 = bab(3, "LOG & REKOD", "Catat setiap sesi. Apa yang diukur akan bertambah baik.", "kulit.jpg");

const barisLog = Array.from({ length: 22 }, () => `<tr>${"<td></td>".repeat(7)}</tr>`).join("");
const hLog = hal("teks log", `
  <h1>Log Latihan</h1>
  <p class="kecil">Salin halaman ini atau cetak berulang kali. Contoh catatan: <b>60 kg × 10, 10, 9</b>.</p>
  <table class="kosong-log"><thead><tr><th>Tarikh</th><th>Sesi</th><th>Senaman</th><th>Set 1</th><th>Set 2</th><th>Set 3</th><th>Set 4</th></tr></thead><tbody>${barisLog}</tbody></table>`);

const UKUR = ["Berat badan (kg)", "Lilit pinggang (cm, paras pusat)", "Lilit pinggul (cm)", "Lilit dada (cm)", "Lilit lengan (cm)", "Lilit paha (cm)", "Langkah purata sehari", "Gambar diambil (✓)"];
const hUkur = hal("teks log", `
  <h1>Rekod Ukuran Badan</h1>
  <p>Ukur pada waktu pagi sebelum makan, setiap 4 minggu. Ambil gambar dari hadapan, sisi dan belakang di tempat dan cahaya yang sama. Penimbang sahaja tidak menunjukkan perubahan bentuk badan.</p>
  <table class="kosong-log ukur"><thead><tr><th>Ukuran</th><th>Minggu 0</th><th>Minggu 4</th><th>Minggu 8</th><th>Minggu 12</th><th>Minggu 16</th></tr></thead>
  <tbody>${UKUR.map((u) => `<tr><td>${esc(u)}</td>${"<td></td>".repeat(5)}</tr>`).join("")}</tbody></table>
  <h2>Matlamat saya</h2>
  <div class="garis"></div><div class="garis"></div><div class="garis"></div>`);

const hPenafian = hal("teks", `
  <h1>Penafian &amp; Kredit</h1>
  <p>Kandungan buku ini adalah untuk tujuan pendidikan dan bukan pengganti nasihat perubatan atau jurulatih bertauliah. Dapatkan kebenaran doktor sebelum memulakan program senaman, terutamanya jika anda menghidap penyakit jantung, tekanan darah tinggi, kencing manis, masalah sendi atau tulang belakang, sedang hamil, atau baru bersalin.</p>
  <p>Hasil setiap individu berbeza bergantung pada genetik, pemakanan, tidur, umur dan konsistensi. Tiada jaminan hasil tertentu dalam tempoh tertentu.</p>
  <p>Gunakan peralatan dengan betul, mulakan dengan beban ringan, dan gunakan penjaga (spotter) atau penyokong keselamatan untuk senaman berat seperti Squat Bar dan Bench Press.</p>
  <h2>Kredit foto</h2>
  <p>Foto kulit dan halaman bab daripada Pexels.com, digunakan di bawah Lesen Pexels. Individu dalam foto tidak berkaitan dengan BentukBadan dan tidak menyokong produk ini.</p>`);

const html = `<!doctype html>
<html lang="ms"><head><meta charset="utf-8">
<title>BentukBadan: Buku Latihan</title>
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Kalam:wght@700&family=Montserrat:wght@500;600;700&display=block" rel="stylesheet">
<style>
  @page { size: A4; margin: 0; }
  :root { --kuning: #ffd523; --hitam: #1d1a1a; --hijau: #1f8a4c; --kelabu: #5d6b62; --krim: #faf6e1; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Montserrat, sans-serif; color: var(--hitam); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .hal { width: 210mm; height: 297mm; position: relative; overflow: hidden; page-break-after: always; background: #fff; }
  h1, .tajuk-kulit, .bab h1 { font-family: "Archivo Black", sans-serif; }
  .logo { font-family: "Archivo Black"; letter-spacing: -.01em; }
  .logo em { font-style: normal; color: var(--hijau); }
  .kaki { position: absolute; bottom: 7mm; left: 14mm; right: 14mm; display: flex; justify-content: space-between; align-items: center; font-size: 9pt; font-weight: 700; }
  .kaki .logo { font-size: 11pt; }
  .kecil { font-size: 8pt !important; color: var(--kelabu); line-height: 1.45 !important; }

  .kulit { display: flex; flex-direction: column; }
  .kulit .atas { background: var(--kuning); padding: 14mm 14mm 10mm; text-align: center; }
  .kulit .logo { font-size: 15pt; }
  .kulit .sub { font-family: "Archivo Black"; font-size: 13.5pt; line-height: 1.3; margin: 7mm 6mm 4mm; }
  .tajuk-kulit { font-size: 50pt; line-height: 1; }
  .kulit .gambar { flex: 1; background: #ddd center 30%/cover no-repeat; }
  .kulit .bawah { background: var(--hitam); color: #fff; text-align: center; padding: 12mm; font-family: "Archivo Black"; font-size: 17pt; }

  .teks { padding: 16mm 17mm 18mm; }
  .teks h1 { font-size: 28pt; margin: 0 0 5mm; line-height: 1.05; }
  .teks p, .teks li { font-size: 10pt; line-height: 1.55; }
  .teks h2, .prog h2 { font-family: Kalam, cursive; font-size: 17pt; margin: 5mm 0 1mm; }
  .prog h2 { margin-top: 3.5mm; }
  .kotak { background: var(--kuning); padding: 4mm 6mm; margin-top: 5mm; }
  .kotak p { margin: 1mm 0; font-size: 9.3pt !important; line-height: 1.5 !important; }

  table { width: 100%; border-collapse: collapse; }
  .pilih { margin-top: 4mm; }
  .pilih th { background: var(--hitam); color: #fff; font-size: 8.5pt; text-align: left; padding: 2mm 2.5mm; }
  .pilih td { font-size: 8.8pt; padding: 2mm 2.5mm; border-bottom: 1px solid #ddd; }
  .pilih tr:nth-child(even) td { background: var(--krim); }
  .pilih b { font-family: "Archivo Black"; color: var(--hijau); margin-right: 1mm; }

  .istilah { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; }
  .istilah div { background: var(--krim); padding: 3mm 4mm; font-size: 8.8pt; line-height: 1.45; }
  .istilah b { display: block; font-family: "Archivo Black"; font-weight: 400; font-size: 10pt; margin-bottom: .5mm; }
  .rutin { padding-left: 6mm; margin: 1mm 0; }
  .rutin li { margin-bottom: 1mm; }

  .kand-bah { margin-bottom: 5mm; }
  .kand-tajuk { font-family: "Archivo Black"; font-size: 12pt; background: var(--kuning); padding: 2mm 3mm; display: flex; gap: 3mm; align-items: baseline; }
  .kand-tajuk em { margin-left: auto; font-family: Montserrat; font-style: normal; font-size: 8pt; font-weight: 700; }
  .kand ol { margin: 2mm 0 0; padding-left: 8mm; }
  .kand li { font-size: 9.5pt !important; line-height: 1.35 !important; padding: .6mm 0; }
  .kand li span { font-weight: 700; }
  .kand li i { font-style: normal; color: var(--kelabu); margin-left: 2mm; font-size: 8pt; }

  .bab { background: var(--hitam); color: #fff; display: flex; flex-direction: column; justify-content: flex-end; padding: 22mm 18mm; }
  .bab .gambar { position: absolute; inset: 0; background: center/cover no-repeat; opacity: .45; }
  .bab > * { position: relative; }
  .bab .bil { font-family: "Archivo Black"; font-size: 80pt; color: var(--kuning); line-height: 1; }
  .bab h1 { font-size: 44pt; margin: 2mm 0 4mm; line-height: 1; }
  .bab p { font-size: 13pt; max-width: 150mm; margin: 0; line-height: 1.45; }

  .pita-prog { background: var(--kuning); padding: 6mm 14mm 5mm; display: flex; align-items: center; gap: 6mm; }
  .pno { font-family: "Archivo Black"; font-size: 46pt; line-height: 1; }
  .plabel { font-size: 8pt; font-weight: 700; letter-spacing: .1em; }
  .pita-prog h1 { font-size: 28pt; line-height: 1.05; margin: 1mm 0 0; text-transform: uppercase; }
  .prog .isi { padding: 6mm 14mm 0; }
  .prog p { font-size: 10pt; line-height: 1.55; margin: 1mm 0; }
  .tagline { font-family: Kalam, cursive; font-size: 17pt !important; margin: 0 0 3mm !important; }
  .fakta { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 2mm; }
  .fakta div { background: var(--krim); padding: 2.5mm 3.5mm; font-size: 8.8pt; line-height: 1.4; }
  .fakta div:first-child { grid-row: span 2; }
  .fakta b { display: block; font-size: 7pt; letter-spacing: .08em; text-transform: uppercase; color: var(--kelabu); margin-bottom: .5mm; }
  .minggu { display: grid; grid-template-columns: repeat(7, 1fr); gap: 1.5mm; margin: 1mm 0 1.5mm; }
  .minggu div { padding: 2mm 1.5mm; min-height: 14mm; font-size: 8pt; font-weight: 700; line-height: 1.25; }
  .minggu i { display: block; font-style: normal; font-size: 6.8pt; font-weight: 600; opacity: .75; margin-bottom: 1mm; text-transform: uppercase; letter-spacing: .05em; }
  .minggu .latih { background: var(--hitam); color: #fff; }
  .minggu .kardio { background: #d9efe1; }
  .minggu .rehat { background: #eee; color: #888; }
  .fasa { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; margin-top: 1mm; }
  .fasa div { border-top: 3px solid var(--hitam); background: var(--krim); padding: 2.5mm 3mm; font-size: 8pt; line-height: 1.4; }
  .fasa i { display: block; font-style: normal; font-size: 7pt; font-weight: 700; color: var(--kelabu); text-transform: uppercase; letter-spacing: .05em; }
  .fasa b { display: block; font-family: "Archivo Black"; font-weight: 400; font-size: 10pt; margin: .5mm 0 1mm; }
  .dua { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; }

  .pita-kecil { background: var(--kuning); padding: 5mm 14mm; display: flex; justify-content: space-between; font-family: "Archivo Black"; font-size: 12pt; }
  .pita-kecil em { font-style: normal; font-family: Montserrat; font-weight: 700; font-size: 9pt; letter-spacing: .08em; align-self: center; }
  .hari-grid { display: grid; gap: 5mm; margin-bottom: 4mm; }
  .hari-grid.n3, .hari-grid.n4 { grid-template-columns: 1fr 1fr; }
  .hari-grid.n1, .hari-grid.n2 { grid-template-columns: 1fr; }
  .hari { border: 1.5px solid var(--hitam); break-inside: avoid; }
  .hari-tajuk { background: var(--hitam); color: #fff; padding: 2.5mm 3.5mm; display: flex; flex-direction: column; }
  .hari-tajuk b { font-family: "Archivo Black"; font-weight: 400; font-size: 13pt; }
  .hari-tajuk span { font-size: 7.8pt; opacity: .85; }
  .hari th { font-size: 7pt; text-transform: uppercase; letter-spacing: .05em; text-align: left; padding: 1.8mm 2.5mm; background: var(--krim); }
  .hari td { font-size: 8.6pt; padding: 1.9mm 2.5mm; border-top: 1px solid #e6e6e6; vertical-align: top; font-weight: 600; }
  .hari td small { display: block; font-size: 6.5pt; color: var(--kelabu); font-weight: 500; }
  .hari td:nth-child(n+2), .hari th:nth-child(n+2) { text-align: center; white-space: nowrap; }

  .sen-grid { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(3, 1fr); gap: 4mm; padding: 5mm 13mm 0; height: 258mm; }
  .sen { border: 1.5px solid var(--hitam); padding: 3.2mm 4mm; position: relative; overflow: hidden; }
  .sen-no { position: absolute; top: 3mm; right: 4mm; font-family: "Archivo Black"; font-size: 22pt; color: var(--kuning); -webkit-text-stroke: 1px var(--hitam); }
  .sen h3 { font-family: "Archivo Black"; font-weight: 400; font-size: 13pt; margin: 0 14mm 0 0; line-height: 1.15; }
  .sen .en { font-size: 7.5pt; color: var(--kelabu); margin: .3mm 0 1.5mm; font-style: italic; }
  .cip { display: flex; flex-wrap: wrap; gap: 1mm; margin-bottom: 1.5mm; }
  .cip span { background: var(--krim); font-size: 7.3pt; padding: 1mm 2mm; font-weight: 600; }
  .sen ol { padding-left: 4.5mm; margin: 0 0 2mm; }
  .sen li { font-size: 7.9pt; line-height: 1.38; margin-bottom: .5mm; }
  .silap { font-size: 7.6pt; line-height: 1.4; background: #fde8e4; padding: 1.5mm 2mm; margin-bottom: 1.5mm; }
  .var { display: flex; flex-direction: column; gap: .8mm; font-size: 7.6pt; line-height: 1.35; }

  .kosong-log th { background: var(--hitam); color: #fff; font-size: 8pt; padding: 2mm; text-align: left; }
  .kosong-log td { border: 1px solid #bbb; height: 9.3mm; font-size: 9pt; padding: 0 2mm; }
  .kosong-log.ukur td { height: 13mm; }
  .kosong-log.ukur td:first-child { font-weight: 600; width: 36%; background: var(--krim); }
  .garis { border-bottom: 1px solid #999; height: 11mm; }
  @media screen { body { background: #888; } .hal { margin: 10px auto; box-shadow: 0 4px 20px rgba(0,0,0,.3); } }
</style></head><body>
${hKulit}${hPilih}${hAsas}${hPanas}${hKand}${hBab1}${hProg}${hBab2}${hPust}${hBab3}${hLog}${hUkur}${hPenafian}
</body></html>`;

// Pastikan nombor halaman dalam kandungan tepat.
if (mulaLog !== muka - 2) throw new Error(`Nombor halaman kandungan tidak sepadan (${mulaLog} lwn ${muka - 2})`);

const htmlPath = path.join(OUT, "latihan.html");
fs.writeFileSync(htmlPath, html);

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
// Kesan kandungan yang melimpah keluar dari halaman (teks terpotong).
const limpah = await page.evaluate(() => [...document.querySelectorAll(".hal")].map((h, i) => {
  const bawah = h.getBoundingClientRect().bottom;
  const terlebih = [...h.querySelectorAll(".isi, .sen, .hari, table, .kotak, p")].some((e) => e.getBoundingClientRect().bottom > bawah - 14 * 3.78 + 1 && !e.closest(".bab"))
    || [...h.querySelectorAll(".sen")].some((e) => e.scrollHeight > e.clientHeight + 1);
  return terlebih ? i + 1 : 0;
}).filter(Boolean));
if (limpah.length) console.warn("AMARAN: kandungan mungkin melimpah pada halaman", limpah.join(", "));
const pdfPath = path.join(OUT, "BentukBadan-Buku-Latihan.pdf");
await page.pdf({ path: pdfPath, format: "A4", printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log(`Siap: ${pdfPath} (${(fs.statSync(pdfPath).size / 1e6).toFixed(1)} MB), ${muka} halaman, ${PROGRAM.length} program, ${SENAMAN.length} senaman`);
