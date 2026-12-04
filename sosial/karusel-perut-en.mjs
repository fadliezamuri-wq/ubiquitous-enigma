// English carousel (1080x1350): "Sit-ups won't flatten your belly", from the Flat Belly programme
// in the BentukBadan workout book.
// Build: node sosial/karusel-perut-en.mjs  →  sosial/keluaran/perut-en-01.png ... perut-en-09.png
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PROGRAM } from "../fitness/buku/latihan/program.mjs";
import { SENAMAN } from "../fitness/buku/latihan/senaman.mjs";
const EN = Object.fromEntries(SENAMAN.map((s) => [s.nama, s.en]));

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const OUT = path.join(HERE, "keluaran");
fs.mkdirSync(OUT, { recursive: true });
const url = (p) => pathToFileURL(path.join(ROOT, p)).href;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const tanpaCondong = (s) => String(s).replace(/_/g, "");

// Litar teras diambil terus daripada program dalam buku supaya angka sentiasa sepadan.
const perut = PROGRAM.find((p) => p.id === "perut-rata");
const litar = perut.hari.find((h) => h.tajuk === "Litar Teras");
const JUMLAH = 10;

const lencana = `<div class="lencana">Bentuk<em>Badan</em></div>`;
const kaki = (i) => `<div class="kaki"><span>${i} / ${JUMLAH}</span>${i === 1 ? "<span>swipe ➜</span>" : ""}</div>`;
const bulatan = `<svg class="bulat" viewBox="0 0 400 150" preserveAspectRatio="none"><path d="M30 80 C 20 20, 380 10, 385 70 C 392 130, 60 150, 25 95 C 10 70, 120 25, 260 22" fill="none" stroke="#1f8a4c" stroke-width="9" stroke-linecap="round"/></svg>`;

const langkah = (no, tajuk, nilai, isi, nota) => `<div class="isi">
    <div class="nota">step ${no} of 4:</div>
    <h1>${tajuk}</h1>
    <div class="nilai">${bulatan}<b>${nilai}</b></div>
    <ul class="semak">${isi.map((x) => `<li>${x}</li>`).join("")}</ul>
    ${nota ? `<div class="nota hijau statik">${nota}</div>` : ""}
  </div>`;

const slaid = [
  // 1. Cangkuk
  `<div class="isi">
    <div class="nota">my gym notes:</div>
    <h1>100 <s>sit-ups</s> a day and your belly <mark>won't budge?</mark></h1>
    <p class="besar">It's not you. It's the <b>strategy</b>.</p>
    <div class="cop">SIT-UPS ≠<br>FAT LOSS</div>
    <div class="anak">(save this post ✍️)</div>
  </div>`,
  // 2. Mitos
  `<div class="isi">
    <div class="nota">the biggest myth:</div>
    <h1>You can't burn fat <mark>from one spot</mark></h1>
    <ul class="semak">
      <li>Your body pulls fat from <b>everywhere</b>, in an order set by your genes</li>
      <li>Sit-ups strengthen your abs, but they stay <b>hidden under the fat</b></li>
      <li>Your belly shrinks when your <b>overall body fat</b> drops</li>
    </ul>
    <div class="banding">
      <div><b>Fat ↓</b><span>whole body</span></div>
      <i>›</i>
      <div class="pudar"><b><s>Sit-ups</s></b><span>100 a day</span></div>
    </div>
  </div>`,
  // 3. Ringkasan 4 langkah
  `<div class="isi">
    <div class="nota">so what actually works?</div>
    <h1>4 steps to a <mark>flat belly</mark></h1>
    <ol class="empat">
      <li><b>Eat less</b><span>300–500 kcal a day</span></li>
      <li><b>Lift weights</b><span>3 times a week</span></li>
      <li><b>Walk more</b><span>10,000 steps a day</span></li>
      <li><b>Train your core</b><span>10 minutes, twice a week</span></li>
    </ol>
    <div class="nota hijau statik">swipe for the details ➜</div>
  </div>`,
  // 4–7. Empat langkah
  langkah(1, "Cut <mark>calories</mark>", "300–500 kcal", [
    "A day, below what your body burns",
    "Biggest hidden calories: <b>sweet drinks, kuih, fried food</b>",
    "No need to quit rice. Control the <b>portion</b>",
  ], "losing 0.5–1% of body weight a week is great."),
  langkah(2, "Lift <mark>weights</mark>", "3× a week", [
    "Lifting tells your body to <b>keep muscle</b> while you eat less",
    "Focus on big lifts: <b>squats, Romanian deadlifts, push-ups, rows</b>",
    "More muscle = <b>easier</b> to stay lean",
  ]),
  langkah(3, "Walk <mark>more</mark>", "10,000 steps", [
    "The easiest way to burn extra calories <b>without wearing you out</b>",
    "A <b>10–15 minute walk after meals</b> helps control blood sugar",
    "Use your phone or a smartwatch to count steps",
  ]),
  `<div class="isi">
    <div class="nota">step 4 of 4:</div>
    <h1 class="kecil-h">Core circuit <span class="biru">(screenshot this)</span></h1>
    <p class="sub">10 minutes, 2–3 rounds, twice a week</p>
    <table>
      <thead><tr><th>Exercise</th><th>Reps</th><th>Rest</th></tr></thead>
      <tbody>${litar.senaman.map(([n, , ul, re]) => `<tr><td>✓ ${esc(EN[n].replace(/^Front /, ""))}</td><td>${esc(ul.replace(/ ?s\/k/, "/side"))}</td><td>${esc(re)}</td></tr>`).join("")}</tbody>
    </table>
    <div class="nota hijau statik">*how to do every exercise is in the book.</div>
  </div>`,
  // 8. Ukur pinggang
  `<div class="isi">
    <div class="nota">most important:</div>
    <h1>Measure your waist, <mark>not your weight</mark></h1>
    <ul class="semak">
      <li>When you lift, muscle goes up a little as fat goes down. <b>The scale may not move</b></li>
      <li>Measure at <b>belly-button level</b>, in the morning before eating</li>
      <li>Repeat every <b>4 weeks</b>. Take a photo too</li>
    </ul>
    <div class="pita-ukur"><span>Week 0</span><span>Week 4</span><span>Week 8</span><span>Week 12</span></div>
    <div class="nota hijau statik">smaller waist = real belly fat loss.</div>
  </div>`,
  // 9. Ajakan
  `<div class="isi">
    <div class="nota">want the full plan?</div>
    <h1>12-week <mark>flat belly</mark> plan</h1>
    <p class="besar kecil-p">Monday–Sunday schedule, sets &amp; reps, how to do every exercise, plus 12 more plans and 100 Malaysian recipes. (Ebooks in Bahasa Melayu.)</p>
    <div class="nota-kuning"><b>Comment <em class="biru">"BELLY"</em></b><span>and I'll send you the link</span></div>
    <div class="halaman"><img src="${url("sosial/img/perut-program.jpg")}"><img src="${url("sosial/img/perut-sesi.jpg")}"></div>
  </div>`,
  `<div class="isi">
    <div class="nota">sources:</div>
    <h1 class="kecil-h">References</h1>
    <p class="sub-r">The facts in this post are based on:</p>
    <ol class="rujuk"><li><b>No spot reduction</b>Vispute et al. (2011). The effect of abdominal exercise on abdominal fat. <i>J. Strength Cond. Res.</i>, 25(9), 2559–2564.</li><li><b>Calorie deficit &amp; body weight</b>Hall et al. (2011). Quantification of the effect of energy imbalance on bodyweight. <i>The Lancet</i>, 378, 826–837.</li><li><b>Lose 0.5–1% a week, keep muscle</b>Helms, Aragon &amp; Fitschen (2014). <i>J. Int. Soc. Sports Nutrition</i>, 11, 20.</li><li><b>Daily steps</b>Paluch et al. (2022). Daily steps and all-cause mortality. <i>The Lancet Public Health</i>, 7(3), e219–e228.</li><li><b>Walking after meals</b>Reynolds et al. (2016). Advice to walk after meals… <i>Diabetologia</i>, 59(12), 2572–2578.</li></ol>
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
  .nota.hijau.statik { margin-top: 34px; font-size: 38px; }
  h1 { font-family: "Archivo Black"; font-weight: 400; font-size: 88px; line-height: 1.03; letter-spacing: -.01em; text-transform: uppercase; }
  h1 s, .banding s { text-decoration-color: #d63b2f; text-decoration-thickness: 10px; }
  h1.kecil-h { font-size: 72px; }
  mark { background: linear-gradient(transparent 55%, #ffd523 55%, #ffd523 92%, transparent 92%); color: inherit; padding: 0 6px; }
  .biru { color: #1f8a4c; }
  .besar { font-family: Kalam; font-size: 50px; line-height: 1.3; margin-top: 30px; }
  .besar b { color: #1f8a4c; }
  .kecil-p { font-size: 40px; margin-top: 24px; }
  .sub { font-family: Kalam; font-size: 38px; color: #6b6555; margin: 8px 0 18px; }
  .cop { position: absolute; right: 10px; bottom: 210px; font-family: "Archivo Black"; font-size: 74px; line-height: 1.05; color: #d63b2f;
    border: 9px solid #d63b2f; border-radius: 18px; padding: 24px 34px; transform: rotate(-8deg); text-align: center; opacity: .9; }
  .anak { position: absolute; left: 0; bottom: 60px; font-family: Kalam; font-size: 44px; transform: rotate(-4deg); }
  .semak { list-style: none; padding: 0; margin-top: 44px; }
  .semak li { font-family: Kalam; font-size: 46px; line-height: 1.25; margin-bottom: 26px; padding-left: 62px; position: relative; }
  .semak li::before { content: "✓"; position: absolute; left: 0; color: #1f8a4c; font-weight: 700; }
  .semak b { color: #1f8a4c; }
  .banding { display: flex; align-items: center; gap: 36px; margin-top: 40px; }
  .banding div { display: flex; flex-direction: column; }
  .banding b { font-family: "Archivo Black"; font-weight: 400; font-size: 84px; color: #1f8a4c; line-height: 1; }
  .banding span { font-family: Kalam; font-size: 38px; }
  .banding i { font-family: "Archivo Black"; font-size: 100px; font-style: normal; }
  .banding .pudar b, .banding .pudar span { color: #a9a393; }
  .empat { list-style: none; padding: 0; margin-top: 50px; counter-reset: n; display: grid; gap: 26px; }
  .empat li { counter-increment: n; display: grid; grid-template-columns: 110px 1fr; align-items: center; background: #fff; padding: 22px 28px;
    box-shadow: 0 10px 24px rgba(0,0,0,.08); border-left: 10px solid #ffd523; }
  .empat li::before { content: counter(n); grid-row: span 2; font-family: "Archivo Black"; font-size: 80px; color: #1f8a4c; line-height: 1; }
  .empat b { font-family: "Archivo Black"; font-weight: 400; font-size: 44px; text-transform: uppercase; }
  .empat span { font-family: Kalam; font-size: 38px; color: #6b6555; }
  .nilai { position: relative; width: 820px; height: 170px; display: grid; place-items: center; margin: 26px 0 0 -30px; }
  .nilai .bulat { position: absolute; inset: 0; width: 100%; height: 100%; }
  .nilai b { font-family: "Archivo Black"; font-weight: 400; font-size: 62px; color: #1f8a4c; white-space: nowrap; }
  table { width: 100%; border-collapse: collapse; font-family: Kalam; font-size: 42px; }
  th { text-align: left; font-family: Montserrat; font-weight: 700; font-size: 26px; color: #8b8573; text-transform: uppercase; letter-spacing: .08em; padding-bottom: 12px; }
  td { padding: 18px 0; border-bottom: 3px dashed #d4cdb8; }
  td:nth-child(n+2), th:nth-child(n+2) { text-align: right; }
  td:nth-child(2) { color: #1f8a4c; font-weight: 700; }
  td:nth-child(3) { color: #6b6555; }
  .pita-ukur { margin-top: 40px; display: grid; grid-template-columns: repeat(4, 1fr); background: #ffd523; border: 4px solid #1d1a1a; border-radius: 8px;
    background-image: repeating-linear-gradient(90deg, #1d1a1a 0 3px, transparent 3px 22px); background-size: 100% 26px; background-repeat: no-repeat; padding-top: 40px; }
  .pita-ukur span { font-family: Kalam; font-weight: 700; font-size: 32px; text-align: center; padding: 10px 0 14px; }
  .nota-kuning { margin-top: 34px; background: #fff3b0; padding: 26px 34px; width: 500px; transform: rotate(-2deg); box-shadow: 0 16px 30px rgba(0,0,0,.15); position: relative; }
  .nota-kuning::before { content: ""; position: absolute; top: -20px; left: 200px; width: 160px; height: 42px; background: rgba(31,138,76,.35); }
  .nota-kuning b { display: block; font-family: "Archivo Black"; font-weight: 400; font-size: 54px; text-transform: uppercase; }
  .nota-kuning em { font-style: normal; }
  .nota-kuning span { font-family: Kalam; font-size: 38px; }
  .rujuk { list-style: none; padding: 0; margin-top: 30px; counter-reset: r; }
  .rujuk li { counter-increment: r; position: relative; padding: 18px 0 18px 64px; border-bottom: 3px dashed #d4cdb8; font-size: 25px; line-height: 1.38; }
  .rujuk li::before { content: counter(r); position: absolute; left: 0; top: 16px; width: 44px; height: 44px; border-radius: 50%; background: #ffd523;
    font-family: "Archivo Black"; font-size: 22px; display: grid; place-items: center; }
  .rujuk b { display: block; font-family: Kalam; font-size: 32px; color: #1f8a4c; font-weight: 700; margin-bottom: 2px; }
  .rujuk i { color: #5d584a; }
  .sub-r { font-family: Kalam; font-size: 36px; color: #6b6555; margin-top: 6px; }
  .halaman { position: absolute; bottom: 0; right: 0; width: 420px; height: 380px; }
  .halaman img { position: absolute; width: 230px; border: 1px solid #ddd; box-shadow: 0 20px 40px rgba(0,0,0,.25); background: #fff; }
  .halaman img:first-child { left: 0; top: 40px; transform: rotate(-6deg); }
  .halaman img:last-child { right: 0; top: 0; transform: rotate(5deg); }
</style></head><body>
${slaid.map((s, i) => `<section class="slaid">${lencana}${s}${kaki(i + 1)}</section>`).join("\n")}
</body></html>`;

const htmlPath = path.join(OUT, "karusel-perut-en.html");
fs.writeFileSync(htmlPath, html);

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
// Amaran jika kandungan melimpah ke kawasan nombor halaman
const limpah = await page.$$eval(".slaid", (els) => els.map((s, i) => {
  const had = s.getBoundingClientRect().bottom - 100;
  return [...s.querySelectorAll(".isi *")].some((e) => e.getBoundingClientRect().bottom > had + 1) ? i + 1 : 0;
}).filter(Boolean));
if (limpah.length) console.warn("WARNING: content overflows on slide", limpah.join(", "));
const els = await page.$$(".slaid");
for (const [i, el] of els.entries()) await el.screenshot({ path: path.join(OUT, `perut-en-${String(i + 1).padStart(2, "0")}.png`) });
await browser.close();
console.log(`Siap: ${els.length} slaid dalam ${OUT}`);
