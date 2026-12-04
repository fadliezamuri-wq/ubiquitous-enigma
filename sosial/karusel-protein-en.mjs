// English carousel (1080x1350): high-protein Malaysian dishes, from the BentukBadan recipe book.
// Build: node sosial/karusel-protein-en.mjs  →  sosial/keluaran/protein-en-01.png ... protein-en-09.png
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { RESEPI } from "../fitness/buku/resepi.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const OUT = path.join(HERE, "keluaran");
fs.mkdirSync(OUT, { recursive: true });
const kredit = JSON.parse(fs.readFileSync(path.join(ROOT, "fitness/buku/gambar/resepi/kredit.json"), "utf8"));
const foto = (n) => pathToFileURL(path.join(ROOT, `fitness/buku/gambar/resepi/${n}.jpg`)).href;
const kulit = (f) => pathToFileURL(path.join(ROOT, "fitness/public/img", f)).href;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const r = (n) => RESEPI[n - 1];

// Nama pendek untuk kad + satu baris "kenapa"
const HIDANGAN = {
  1: ["Nasi Lemak", "Swap the fried egg for 4 egg whites + air-fried anchovies."],
  72: ["Chicken Satay (10 sticks)", "Grilled chicken breast. 2 tbsp of peanut sauce is plenty."],
  34: ["Soto Ayam", "Clear spiced chicken broth. Low fat, keeps you full."],
  53: ["Ikan Bakar Air Asam", "Grilled fish. Highest protein for the fewest calories."],
  28: ["Ayam Masak Merah", "Bake the chicken first, then add the sauce. Just 2 tsp of oil."],
  47: ["Tom Yam Campur", "Prawns + squid + fish in one bowl."],
  22: ["Murtabak Ayam", "Spring roll wrapper, baked instead of pan-fried in oil."],
  25: ["Steamed Egg Pudding", "A sweet dessert with 37 g of protein."],
};
const pasangan = [[1, 72], [34, 53], [28, 47], [22, 25]];
const sehari = [[1, "Breakfast"], [28, "Lunch"], [25, "Snack"], [72, "Dinner"]];
const JUMLAH = 10;

const lencana = `<div class="lencana">Bentuk<em>Badan</em></div>`;
const kaki = (i) => `<div class="kaki"><span>${i} / ${JUMLAH}</span>${i === 1 ? "<span>swipe ➜</span>" : ""}</div>`;
const bulatan = `<svg class="bulat" viewBox="0 0 400 150" preserveAspectRatio="none"><path d="M30 80 C 20 20, 380 10, 385 70 C 392 130, 60 150, 25 95 C 10 70, 120 25, 260 22" fill="none" stroke="#1f8a4c" stroke-width="9" stroke-linecap="round"/></svg>`;

function kad(n) {
  const [nama, nota] = HIDANGAN[n];
  const k = kredit[n];
  return `<div class="kad">
    <div class="polaroid"><div class="pita"></div><img src="${foto(n)}"><small>Photo: ${esc(k.artist.slice(0, 34))} · ${esc(k.license)}</small></div>
    <div class="teks">
      <h3>${esc(nama)}</h3>
      <div class="nilai">${bulatan}<b>${r(n).protein} g</b></div>
      <div class="kcal">protein · ${r(n).kalori} kcal</div>
      <p>${esc(nota)}</p>
    </div>
  </div>`;
}

const slaid = [
  // 1. Cangkuk
  `<div class="isi">
    <div class="nota">my kitchen notes:</div>
    <h1 class="h1-1">Want muscle but can't give up <mark>nasi lemak?</mark></h1>
    <p class="besar sempit">8 Malaysian dishes with <b>30–48 g of protein</b> per plate. No boiled chicken breast needed.</p>
    <div class="buku1"><img src="${kulit("kulit-resepi.jpg")}"></div>
    <div class="anak">(save this post ✍️)</div>
  </div>`,
  // 2. Prinsip
  `<div class="isi">
    <div class="nota">first:</div>
    <h1>Protein first, <mark>then calories</mark></h1>
    <ul class="semak">
      <li>Aim for <b>1.6–2.2 g</b> of protein per kg of body weight</li>
      <li>Weigh 70 kg? That's about <b>110–155 g</b> a day</li>
      <li>Split it across <b>3–4 meals</b></li>
    </ul>
    <div class="banding">
      <div><b>30–40 g</b><span>per meal</span></div>
      <i>›</i>
      <div class="pudar"><b><s>100 g</s></b><span>in one sitting</span></div>
    </div>
    <div class="nota hijau">so every plate has to pull its weight.</div>
  </div>`,
  // 3–6. Kad hidangan
  ...pasangan.map(([a, b]) => `<div class="isi dua">${kad(a)}<hr>${kad(b)}</div>`),
  // 7. Senarai penuh
  `<div class="isi">
    <h1 class="kecil-h">The full list <span class="biru">(screenshot this)</span></h1>
    <table>
      <thead><tr><th>Dish</th><th>Protein</th><th>Calories</th></tr></thead>
      <tbody>${[...Object.keys(HIDANGAN).map(Number), 83].sort((a, b) => r(b).protein - r(a).protein)
        .map((n) => `<tr><td>✓ ${esc(HIDANGAN[n]?.[0] || "Sambal Eggs (2 eggs)")}</td><td>${r(n).protein} g</td><td>${r(n).kalori}</td></tr>`).join("")}</tbody>
    </table>
    <div class="nota hijau statik">*per serving, lighter versions from the book.</div>
  </div>`,
  // 8. Contoh sehari
  `<div class="isi">
    <div class="nota">a day of eating:</div>
    <h1 class="h1-8">${sehari.reduce((t, [n]) => t + r(n).protein, 0)} g protein, <mark>still delicious</mark></h1>
    <div class="hari">${sehari.map(([n, w]) => `<div><img src="${foto(n)}"><span>${w}</span><b>${esc(HIDANGAN[n][0])}</b><i>${r(n).protein} g · ${r(n).kalori} kcal</i></div>`).join("")}</div>
    <div class="jumlah"><span>Total</span><b>${sehari.reduce((t, [n]) => t + r(n).protein, 0)} g protein</b><b>${sehari.reduce((t, [n]) => t + r(n).kalori, 0).toLocaleString("en")} kcal</b></div>
  </div>`,
  // 9. Ajakan
  `<div class="isi">
    <div class="nota">want the full list?</div>
    <h1 class="h1-9">100 recipes + <mark>13 workout plans</mark></h1>
    <p class="besar kecil-p">Calories and protein for every dish, plus plans for every goal: fat loss, muscle, flat belly, glutes. (Ebooks in Bahasa Melayu.)</p>
    <div class="nota-kuning"><b>Comment <em class="biru">"RECIPE"</em></b><span>and I'll send you the link</span></div>
    <div class="buku2"><img src="${kulit("kulit-resepi.jpg")}"><img src="${kulit("kulit-latihan.jpg")}"></div>
  </div>`,
  `<div class="isi">
    <div class="nota">sources:</div>
    <h1 class="kecil-h">References</h1>
    <p class="sub-r">The facts in this post are based on:</p>
    <ol class="rujuk"><li><b>Protein 1.6–2.2 g/kg a day</b>Morton et al. (2018). <i>British Journal of Sports Medicine</i>, 52(6), 376–384.</li><li><b>30–40 g of protein per meal</b>Schoenfeld &amp; Aragon (2018). How much protein can the body use in a single meal? <i>J. Int. Soc. Sports Nutrition</i>, 15, 10.</li><li><b>Protein and exercise</b>Jäger et al. (2017). ISSN position stand: Protein and exercise. <i>J. Int. Soc. Sports Nutrition</i>, 14, 20.</li><li><b>Calories: 4/4/9 per gram</b>FAO (2003). <i>Food energy: Methods of analysis and conversion factors</i>. Food and Nutrition Paper 77.</li><li><b>Protein &amp; calories per dish</b>Estimates from the BentukBadan recipe book. Check against the Malaysian Food Composition Database (MyFCD).</li></ol>
  </div>`,
];

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Kalam:wght@400;700&family=Montserrat:wght@500;600;700&display=block" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; }
  body { background: #777; }
  .slaid { width: 1080px; height: 1350px; position: relative; overflow: hidden; margin-bottom: 20px;
    background-color: #fbf8ee; background-image: radial-gradient(#d9d3c2 1.6px, transparent 1.6px); background-size: 34px 34px;
    font-family: Montserrat, sans-serif; color: #1d1a1a; }
  .slaid::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 22px; background: #ffd523; }
  .lencana { position: absolute; top: 44px; right: 52px; font-family: "Archivo Black"; font-size: 30px; background: #1d1a1a; color: #fff;
    padding: 10px 20px; border-radius: 10px; transform: rotate(2deg); }
  .lencana em { font-style: normal; color: #ffd523; }
  .kaki { position: absolute; bottom: 40px; left: 90px; right: 60px; display: flex; justify-content: space-between; font-family: Kalam; font-size: 32px; color: #8b8573; }
  .isi { position: absolute; inset: 150px 80px 110px 100px; }
  .nota { font-family: Kalam; font-size: 46px; color: #1f8a4c; font-weight: 700; margin-bottom: 10px; transform: rotate(-1.5deg); transform-origin: left; }
  .nota.hijau { position: absolute; bottom: 0; left: 0; font-size: 40px; }
  h1 { font-family: "Archivo Black"; font-weight: 400; font-size: 92px; line-height: 1.02; letter-spacing: -.01em; text-transform: uppercase; }
  h1.kecil-h { font-size: 74px; margin-bottom: 30px; }
  mark { background: linear-gradient(transparent 55%, #ffd523 55%, #ffd523 92%, transparent 92%); color: inherit; padding: 0 6px; }
  .biru { color: #1f8a4c; }
  .besar { font-family: Kalam; font-size: 46px; line-height: 1.3; margin-top: 34px; max-width: 860px; }
  .besar b { color: #1f8a4c; }
  .buku1 { position: absolute; right: -10px; bottom: 20px; width: 340px; transform: rotate(6deg); }
  .buku1 img, .buku2 img { width: 100%; border-radius: 10px; box-shadow: 0 30px 60px rgba(0,0,0,.35); display: block; }
  .anak { position: absolute; left: 0; bottom: 60px; font-family: Kalam; font-size: 44px; transform: rotate(-4deg); }
  .semak { list-style: none; padding: 0; margin-top: 50px; }
  .semak li { font-family: Kalam; font-size: 50px; line-height: 1.25; margin-bottom: 26px; padding-left: 62px; position: relative; }
  .semak li::before { content: "✓"; position: absolute; left: 0; color: #1f8a4c; font-weight: 700; }
  .semak b { color: #1f8a4c; }
  .banding { display: flex; align-items: center; gap: 40px; margin-top: 70px; }
  .banding div { display: flex; flex-direction: column; }
  .banding b { font-family: "Archivo Black"; font-weight: 400; font-size: 100px; color: #1f8a4c; line-height: 1; }
  .banding span { font-family: Kalam; font-size: 40px; }
  .banding i { font-family: "Archivo Black"; font-size: 110px; font-style: normal; }
  .banding .pudar b, .banding .pudar span { color: #a9a393; }
  .banding s { text-decoration-color: #d63b2f; text-decoration-thickness: 10px; }
  .dua { display: flex; flex-direction: column; justify-content: space-between; top: 130px; }
  .dua hr { border: 0; border-top: 4px dashed #cfc8b4; margin: 0 -20px; }
  .kad { display: flex; gap: 50px; align-items: center; }
  .polaroid { position: relative; background: #fff; padding: 18px 18px 46px; width: 390px; flex: none; box-shadow: 0 18px 36px rgba(0,0,0,.18); transform: rotate(-2.5deg); }
  .kad:nth-of-type(2) .polaroid { transform: rotate(2deg); }
  .polaroid img { width: 100%; height: 330px; object-fit: cover; display: block; }
  .polaroid small { position: absolute; left: 18px; right: 18px; bottom: 12px; font-size: 14px; color: #8b8573; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .pita { position: absolute; top: -22px; left: 50%; width: 150px; height: 44px; margin-left: -75px; background: rgba(255,213,35,.75); transform: rotate(-3deg); }
  .teks h3 { font-family: "Archivo Black"; font-weight: 400; font-size: 52px; line-height: 1.05; text-transform: uppercase; }
  .nilai { position: relative; width: 360px; height: 140px; display: grid; place-items: center; margin: 14px 0 0 -20px; }
  .nilai .bulat { position: absolute; inset: 0; width: 100%; height: 100%; }
  .nilai b { font-family: "Archivo Black"; font-weight: 400; font-size: 88px; color: #1f8a4c; }
  .kcal { font-family: Kalam; font-size: 34px; color: #6b6555; margin: -4px 0 12px; }
  .teks p { font-family: Kalam; font-size: 36px; line-height: 1.25; }
  table { width: 100%; border-collapse: collapse; font-family: Kalam; font-size: 40px; }
  th { text-align: left; font-family: Montserrat; font-weight: 700; font-size: 26px; color: #8b8573; text-transform: uppercase; letter-spacing: .08em; padding-bottom: 12px; }
  td { padding: 7px 0; border-bottom: 3px dashed #d4cdb8; }
  td:nth-child(n+2), th:nth-child(n+2) { text-align: right; }
  td:nth-child(2) { color: #1f8a4c; font-weight: 700; }
  td:nth-child(3) { color: #6b6555; }
  .hari { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-top: 30px; }
  .hari div { background: #fff; padding: 14px; box-shadow: 0 10px 24px rgba(0,0,0,.12); display: flex; flex-direction: column; }
  .hari img { width: 100%; height: 170px; object-fit: cover; }
  .hari span { font-family: Kalam; font-size: 30px; color: #1f8a4c; font-weight: 700; margin-top: 8px; }
  .hari b { font-family: "Archivo Black"; font-weight: 400; font-size: 30px; text-transform: uppercase; }
  .hari i { font-style: normal; font-family: Kalam; font-size: 30px; color: #6b6555; }
  .jumlah { margin-top: 24px; display: flex; gap: 30px; align-items: baseline; background: #1d1a1a; color: #fff; padding: 22px 30px; border-radius: 14px; }
  .jumlah span { font-family: Kalam; font-size: 36px; }
  .jumlah b { font-family: "Archivo Black"; font-weight: 400; font-size: 44px; color: #ffd523; }
  .nota-kuning { margin-top: 34px; background: #fff3b0; padding: 26px 34px; width: 500px; transform: rotate(-2deg); box-shadow: 0 16px 30px rgba(0,0,0,.15); position: relative; }
  .nota-kuning::before { content: ""; position: absolute; top: -20px; left: 200px; width: 160px; height: 42px; background: rgba(31,138,76,.35); }
  .nota-kuning b { display: block; font-family: "Archivo Black"; font-weight: 400; font-size: 54px; text-transform: uppercase; }
  .nota-kuning span { font-family: Kalam; font-size: 38px; }
  .nota-kuning em { font-style: normal; }
  .h1-1 { font-size: 82px; }
  .sempit { max-width: 520px; font-size: 42px; }
  .h1-8 { font-size: 74px; }
  .h1-9 { font-size: 80px; }
  .kecil-p { font-size: 40px; margin-top: 24px; }
  .nota.hijau.statik { position: static; margin-top: 26px; font-size: 36px; }
  .rujuk { list-style: none; padding: 0; margin-top: 30px; counter-reset: r; }
  .rujuk li { counter-increment: r; position: relative; padding: 18px 0 18px 64px; border-bottom: 3px dashed #d4cdb8; font-size: 25px; line-height: 1.38; }
  .rujuk li::before { content: counter(r); position: absolute; left: 0; top: 16px; width: 44px; height: 44px; border-radius: 50%; background: #ffd523;
    font-family: "Archivo Black"; font-size: 22px; display: grid; place-items: center; }
  .rujuk b { display: block; font-family: Kalam; font-size: 32px; color: #1f8a4c; font-weight: 700; margin-bottom: 2px; }
  .rujuk i { color: #5d584a; }
  .sub-r { font-family: Kalam; font-size: 36px; color: #6b6555; margin-top: 6px; }
  .buku2 { position: absolute; bottom: 0; right: 0; width: 400px; height: 330px; }
  .buku2 img { position: absolute; width: 210px; }
  .buku2 img:first-child { left: 0; top: 30px; transform: rotate(-7deg); }
  .buku2 img:last-child { right: 0; top: 0; transform: rotate(6deg); }
</style></head><body>
${slaid.map((s, i) => `<section class="slaid">${lencana}${s}${kaki(i + 1)}</section>`).join("\n")}
</body></html>`;

const htmlPath = path.join(OUT, "karusel-protein-en.html");
fs.writeFileSync(htmlPath, html);

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
const els = await page.$$(".slaid");
for (const [i, el] of els.entries()) await el.screenshot({ path: path.join(OUT, `protein-en-${String(i + 1).padStart(2, "0")}.png`) });
await browser.close();
console.log(`Siap: ${els.length} slaid dalam ${OUT}`);
