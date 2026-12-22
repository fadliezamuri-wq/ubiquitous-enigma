// Mug SMA: iklan pop art. render(t) sentiasa deterministik. Koordinat halaman: (0,0) = tengah skrin, 1 unit = 1 px pada zum 1.
import { createPop, T, ellipsePts, rectPts } from './pop.js';
const W = 1080, H = 1920, pop = createPop(document.getElementById('c'), { W, H });
const TL = await (await fetch('timeline.json')).json(), SH = TL.shots;
await Promise.all(['40px Anton', '40px Archivo'].map(f => document.fonts.load(f)));
const img = new Image(); img.src = 'img/cetakan.png'; await img.decode();

// ---------- alat kecil ----------
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (t, a, b) => cl((t - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k, out3 = k => 1 - (1 - k) ** 3, io = k => k * k * (3 - 2 * k), in3 = k => k ** 3;
const back = k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
const PI = Math.PI, TAU = PI * 2;
const COFFEE = { r: .92, y: 1, b: .8 }, SEA = { b: 1 };

// cetakan sebenar, diwarna semula: c = [kiri, kanan]
const tint = (a, b, c) => { const k = document.createElement('canvas'); k.width = k.height = 1400; const g = k.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in';
  const q = g.createLinearGradient(120, 500, 1300, 300); q.addColorStop(0, a); q.addColorStop(.42, b); q.addColorStop(1, c); g.fillStyle = q; g.fillRect(0, 0, 1400, 1400); return k; };
const SEAL = tint('#1583c4', '#17389c', '#54208a'), GR = tint('#E4232B', '#E4232B', '#E4232B'), GB = tint('#38a3e0', '#38a3e0', '#38a3e0');
const stampImg = (im, x, y, R, a = 1, sx = 1) => { const S = pop.S; S.save(); S.globalAlpha = a; S.imageSmoothingQuality = 'high'; S.translate(x, y); S.scale(sx, 1); S.drawImage(im, -R, -R, 2 * R, 2 * R); S.restore(); };
// p: 0→1, plat merah dan biru muda meluncur ke tempatnya, kemudian warna sebenar mengunci
function seal(x, y, R, p = 1, sx = 1) {
  if (p <= 0) return; const e = 1 - out3(cl(p / .75));
  if (p < 1) { stampImg(GR, x - 90 * e, y + 26 * e, R, .9, sx); if (p > .2) stampImg(GB, x + 80 * e, y - 30 * e, R, .9, sx); }
  if (p > .62) stampImg(SEAL, x, y, R, 1, sx);
}

const star = (cx, cy, R, r, n, a0 = 0) => { const o = []; for (let i = 0; i <= n * 2; i++) { const a = a0 + i * PI / n, q = i % 2 ? r : R; o.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); } return o; };
function rays(ink, n = 16, rot = 0, cx = 0, cy = 0, R = 2600) { for (let i = 0; i < n; i++) { const a = rot + i * TAU / n, d = PI / n / 1; pop.fill([[cx, cy], [cx + Math.cos(a) * R, cy + Math.sin(a) * R], [cx + Math.cos(a + d) * R, cy + Math.sin(a + d) * R]], ink); } }
const ground = ink => pop.fill(rectPts(-4000, -4000, 8000, 8000), ink);
function sparkle(x, y, r, k) { if (k <= 0 || k >= 1) return; const q = r * Math.sin(k * PI), p = star(x, y, q, q * .22, 4, k * .5); pop.fill(p, T.white); pop.outline(p, 5, { closed: true }); }

// ---------- mug ----------
const TOPY = -345, BOT = 345;
const bodyPts = (() => { const o = [], half = y => { const k = (y - TOPY) / (BOT - TOPY); return 262 + 10 * Math.sin(k * PI) - 26 * k * k; };
  for (let i = 0; i <= 24; i++) { const y = mix(TOPY, BOT - 70, i / 24); o.push([half(y), y]); }
  const hb = half(BOT - 70); for (let i = 1; i <= 14; i++) { const a = i / 14 * PI / 2; o.push([hb - 70 + 70 * Math.cos(a), BOT - 70 + 70 * Math.sin(a) + 14 * i / 14]); }
  for (let i = 0; i <= 10; i++) { const u = mix(hb - 70, -(hb - 70), i / 10); o.push([u, BOT + 14 + 8 * (1 - (u / (hb - 70)) ** 2)]); }
  const n = o.length; for (let i = 38; i >= 0; i--) o.push([-o[i][0], o[i][1]]); return o; })();
const hOut = [[250, -210], [330, -236], [420, -190], [452, -80], [440, 60], [390, 170], [300, 232], [236, 222]];
const hIn = [[256, 150], [310, 150], [356, 96], [384, 20], [388, -70], [366, -136], [318, -160], [262, -140]];
const smooth = (p, n = 8) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
  for (let k = 0; k < n; k++) { const t = k / n, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); o.push([f(0), f(1)]); } } o.push(p[p.length - 1]); return o; };
const HO = smooth(hOut), HI = smooth(hIn), HANDLE = HO.concat(HI);
const SY = 62, SR = 200;                       // tempat cetakan pada badan mug
function mug({ s = 1, x = 0, y = 0, rot = 0, sealP = 1, coffee = true, fillOff = [0, 0], shadow = null, hint = 0, sx = 1 } = {}) {
  pop.save(); pop.translate(x, y); pop.rotate(rot); pop.scale(s * sx, s);
  if (shadow) { pop.save(); pop.translate(26, 26); pop.fill(HANDLE, shadow); pop.fill(bodyPts, shadow); pop.restore(); }
  pop.save(); pop.translate(...fillOff);
  pop.fill(HANDLE, T.white);
  pop.restore();
  pop.over(HO.slice(18, 50).concat(HI.slice(6, 30)), { b: .22 });
  pop.outline(HO, 13); pop.outline(HI, 11);
  pop.fill(bodyPts, T.white);
  // bayang di kanan dan bawah, dalam titik biru
  pop.save(); pop.clip(bodyPts);
  pop.over([[150, -400], [300, -400], [300, 420], [-60, 420], [90, 330], [168, 190], [186, 0]], { b: .2 });
  pop.over([[214, -400], [300, -400], [300, 420], [90, 420], [190, 270], [224, 60]], { b: .42 });
  pop.restore();
  // bibir mug
  const rim = ellipsePts(0, TOPY, 262, 44), inn = ellipsePts(0, TOPY + 2, 238, 33);
  pop.fill(rim, T.white); pop.fill(inn, { b: .34 });
  if (coffee) { pop.save(); pop.clip(inn); const c = ellipsePts(0, TOPY + 24, 226, 28); pop.fill(c, COFFEE); pop.outline(c, 5, { closed: true }); pop.restore(); }
  pop.outline(inn, 7, { closed: true }); pop.outline(rim, 11, { closed: true }); pop.outline(bodyPts, 14, { closed: true });
  pop.fill(rim, T.white); pop.fill(inn, { b: .34 });
  if (coffee) { pop.save(); pop.clip(inn); const c = ellipsePts(0, TOPY + 26, 226, 28); pop.fill(c, COFFEE); pop.outline(c, 5, { closed: true }); pop.restore(); }
  pop.outline(inn, 7, { closed: true }); pop.outline(rim, 11, { closed: true });
  pop.line([[-226, -250], [-230, -120], [-226, 20]], 12, { taper: .4 });
  if (hint > 0) for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + hint * .25; pop.line(ellipsePts(0, SY, SR - 10, SR - 10, 5, a, a + .19), 9, { taper: 0 }); }
  seal(0, SY, SR, sealP);
  pop.restore();
}

// ---------- tulisan ----------
// tajuk dicetak: warna mendarat dari sisi, garis hitam mengunci
function head(str, x, y, size, ink, drop, p, o = {}) {
  if (p <= 0) return; const e = 1 - out3(cl(p / .7)), dx = (o.fx ?? -160) * e, sc = 1 + .1 * (1 - out3(cl(p)));
  pop.save(); pop.translate(x, y); pop.rotate(o.rot || 0); pop.scale(sc);
  pop.text(str, dx, 0, { size, fill: ink, shadow: { dx: 13, dy: 13, ink: drop, steps: 8 }, outline: p > .45 ? size * .075 : 0, read: 'tajuk:' + str });
  pop.restore();
}
function slip(str, x, y, size, p, o = {}) {
  if (p <= 0) return; const e = 1 - out3(cl(p)), w = pop.measure(str, { size, font: 'Archivo' }) + size * 1.1, h = size * 1.72;
  pop.save(); pop.translate(x, y + 70 * e); pop.rotate(o.rot || 0);
  pop.fill(rectPts(-w / 2 + 12, -h / 2 + 12, w, h), o.drop || T.red); pop.fill(rectPts(-w / 2, -h / 2, w, h), T.white); pop.outline(rectPts(-w / 2, -h / 2, w, h), 7, { closed: true });
  pop.text(str, 0, 3, { size, font: 'Archivo', ...(o.read ? { read: 'label:' + str } : {}) }); pop.restore();
}
// lukis dalam ruang skrin walau kamera bergerak
function screen(fn) { const c = pop.cam(); pop.save(); pop.translate(c.x, c.y); pop.rotate(-c.rot); pop.scale(1 / c.zoom); const k = pop.lineK, m = pop.lineMul; pop.lineK = 1; pop.lineMul = 1; fn(); pop.lineK = k; pop.lineMul = m; pop.restore(); }
function subs(t) { for (const l of TL.lines) if (!l.nosub && t >= l.t - .05 && t < l.c1) slip(l.text, 0, 660, l.text.length > 30 ? 42 : 50, seg(t, l.t - .05, l.t + .16), { rot: -.012, drop: t >= 10 && t < 14 ? T.yellow : t >= 22 || (t >= 4 && t < 10) ? T.blue : T.red }); }

// ---------- syot ----------
const pulse = t => { const b = (t * 2) % 1; return Math.exp(-b * 7); };          // denyut setiap rentak
const MX = -62, CY = 95 + SY * 1.04;
function s1(t) {                                                                // mug kosong
  const z = mix(1, 1.09, io(seg(t, .3, 4))); pop.begin({ zoom: z, y: -10 });
  ground(T.yellow); rays({ y: 1, r: .16 }, 14, t * .02, 0, 60);
  const p = seg(t, 0, .3), wob = t > 2.6 && t < 3.3 ? Math.sin((t - 2.6) * 26) * .035 * (3.3 - t) / .7 : 0;
  mug({ x: MX, y: 95, s: 1.04 * mix(1.14, 1, out3(p)), rot: wob, sealP: 0, coffee: false, shadow: { y: 1, r: .5 }, hint: seg(t, 1, 1.5) > 0 ? t : 0 });
  if (t > 1) { const q = back(seg(t, 1, 1.35)); pop.save(); pop.translate(MX, CY); pop.rotate(wob + .06 * Math.sin(t * 4)); pop.scale(q); pop.text('?', 0, 0, { size: 250, fill: T.red, outline: 18 }); pop.restore(); }
  head('MUG', -210, -690, 210, T.red, T.blue, seg(t, .3, .7), { rot: -.04 }); head('KOSONG?', 0, -470, 250, T.white, T.red, seg(t, .6, 1), { rot: -.03, fx: 200 });
}
                                                       // pusat cetakan dalam halaman
function s2(t) {                                                                // cetakan mendarat
  const k = io(seg(t, 5.3, 7.4)), z = Math.exp(mix(Math.log(1.09), Math.log(2.2), k)) * (1 + .03 * seg(t, 7.4, 9.7)), f = seg(t, 9.72, 10);
  const jolt = t < 4.6 ? 9 * Math.exp(-(t - 4) * 12) * Math.sin(t * 90) : 0;
  pop.begin({ zoom: z, x: mix(0, MX, k), y: mix(-10, CY - 20, k) + jolt });
  ground(T.red); rays({ r: 1, b: .22 }, 14, .06 + t * .02, MX, CY);
  mug({ x: MX, y: 95, s: 1.04, sealP: f > 0 ? 0 : seg(t, 4, 4.55), coffee: false, shadow: { r: 1, b: .55 } });
  if (f > 0) seal(MX, CY, SR * 1.04, 1, Math.max(.02, Math.cos(f * PI / 2)));
  // gelang cop
  const r = seg(t, 4.05, 4.5); if (r > 0 && r < 1) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = mix(300, 520, out3(r)); pop.line([[MX + Math.cos(a) * q, CY + Math.sin(a) * q], [MX + Math.cos(a) * (q + 90 * (1 - r)), CY + Math.sin(a) * (q + 90 * (1 - r))]], 14); }
  [[-196, -150, 7.3], [205, -170, 8], [-215, 190, 8.5], [200, 215, 7.7], [30, -235, 9]].forEach(([x, y, a]) => sparkle(MX + x, CY + y, 44, seg(t, a, a + .7)));
}
const blob = (cx, cy, R, amp, n, ph) => { const o = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, q = R * (1 + amp * Math.sin(a * n + ph) + amp * .6 * Math.sin(a * (n + 2) - ph * 1.3)); o.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); } return o; };
function s3(t) {                                                                // dari atas: kopi, kemudian terjun
  const f = Math.sin(seg(t, 10, 10.24) * PI / 2), d = seg(t, 12.45, 13.75), z = Math.exp(mix(0, Math.log(6.5), in3(d))) ;
  pop.begin({ zoom: z * (1 + .05 * seg(t, 10, 12.45)), x: 0, y: mix(20, 0, d), rot: .25 * in3(d) });
  ground(T.blue); rays({ b: .62 }, 18, t * .05);
  pop.save(); pop.translate(-70 * (1 - d), 0); pop.scale(.86 * Math.max(.02, f), .86);
  pop.fill(ellipsePts(26, 30, 418, 418), { b: 1, r: .55 });
  const hd = [[330, -80], [600, -74], [634, -40], [634, 40], [600, 74], [330, 80]]; pop.fill(hd, T.white); pop.over([[330, 20], [634, 20], [634, 40], [600, 74], [330, 80]], { b: .3 }); pop.outline(hd, 13, { closed: true });
  pop.fill(ellipsePts(0, 0, 415, 415), T.white); pop.outline(ellipsePts(0, 0, 415, 415), 15, { closed: true });
  const inner = ellipsePts(0, 0, 366, 366); pop.fill(inner, { b: .3 });
  pop.save(); pop.clip(inner); pop.fill(ellipsePts(34, 38, 352, 352), { b: .12 });
  const c = out3(seg(t, 10.5, 12.1)), R = 346 * c;
  if (R > 2) { const b = blob(0, 0, R, .045 * (1 - seg(t, 11.6, 12.3)), 5, t * 7); pop.fill(b, COFFEE); pop.outline(b, 10, { closed: true });
    // gelang riak; semasa terjun ia bertukar menjadi laut
    for (let i = 0; i < 4; i++) { const q = ((t * .55 + i / 4) % 1), rr = q * R * .94; pop.outline(ellipsePts(0, 0, rr, rr), 9 * (1 - q) + 2, { closed: true }); }
    if (t < 12.2) { const s = blob(0, 0, 54 * (1 - seg(t, 11.9, 12.2)), .1, 4, t * 20); pop.fill(s, { r: .7, y: 1, b: .3 }); pop.outline(s, 8, { closed: true }); }
    const g = in3(seg(t, 12.75, 13.6)); if (g > 0) { const b2 = blob(0, 0, 250 * g + 3, .05, 6, t * 5); pop.fill(b2, SEA); pop.outline(b2, 5, { closed: true }); for (let i = 1; i < 4; i++) pop.fill(blob(0, 0, 250 * g * i / 4, .06, 5, t * 4 + i), i % 2 ? SEA : { b: .55 }); pop.fill(blob(0, 0, 63 * g, .06, 5, t * 4), SEA); } }
  pop.restore(); pop.outline(inner, 10, { closed: true });
  // titisan
  for (let i = 0; i < 7; i++) { const a = i * 2.4 + .4, q = seg(t, 10.7 + i * .12, 11.4 + i * .12); if (q > 0 && q < 1) { const rr = mix(200, 560, out3(q)), s = 26 * Math.sin(q * PI) + 2, p = ellipsePts(Math.cos(a) * rr, Math.sin(a) * rr, s, s, 20); pop.fill(p, COFFEE); pop.outline(p, 7, { closed: true }); } }
  pop.restore();
}
const wave = (y, A, L, sh, k = 0) => { const o = []; for (let x = -800; x <= 800; x += 16) { const u = (x + sh) / L; o.push([x, y - A * (Math.abs(Math.sin(u * PI)) ** .8) + k * Math.sin(u * 1.7)]); } return o; };
function waveBand(y, A, L, sh, ink, lw = 12) { const w = wave(y, A, L, sh, 8), foam = w.map(([x, yy]) => [x, yy + 26]); pop.fill(w.concat([[900, 2200], [-900, 2200]]), T.white); pop.fill(foam.concat([[900, 2200], [-900, 2200]]), ink); pop.outline(w, lw); pop.outline(foam, 5); }
function cloud(x, y, s, ink = T.white) { const c = [[0, 0, 70], [70, -30, 86], [160, -14, 74], [225, 14, 52], [100, 24, 78]]; pop.save(); pop.translate(x, y); pop.scale(s); c.forEach(q => pop.black(ellipsePts(q[0], q[1], q[2] + 9, q[2] + 9))); c.forEach(q => pop.fill(ellipsePts(q[0], q[1], q[2], q[2]), ink)); pop.over(ellipsePts(110, 50, 130, 44), { b: .22 }); pop.restore(); }
function isle(x, y, kind) {                                                     // mercu tanda yang lalu: gunung, pulau kelapa, piramid
  pop.save(); pop.translate(x, y);
  if (kind === 0) { const m = [[-250, 60], [-30, -330], [60, -250], [240, 60]]; pop.fill(m, { r: .6, b: .75 }); pop.fill([[-104, -200], [-30, -330], [60, -250], [96, -190], [40, -214], [0, -160], [-44, -206]], T.white); pop.outline(m, 11, { closed: true }); }
  else if (kind === 1) { const l = ellipsePts(0, 60, 210, 80); pop.fill(l, { y: 1, r: .3 }); pop.outline(l, 11, { closed: true }); const tr = pop.ribbon(smooth([[-10, 10], [10, -100], [60, -230]]), 40, { tmin: .6 }); pop.fill(tr, { y: 1, r: .7, b: .3 }); pop.outline(tr, 8, { closed: true });
    for (const a of [-2.9, -2.35, -1.6, -.8, -.2, .3]) { const e = smooth([[60, -230], [60 + Math.cos(a) * 80, -260 + Math.sin(a) * 60], [60 + Math.cos(a) * 165, -205 + Math.sin(a) * 70]]), q = pop.ribbon(e, 50, { taper: .5 }); pop.fill(q, { y: 1, b: .75 }); pop.outline(q, 7, { closed: true }); } }
  else { const a = [[-240, 60], [0, -250], [240, 60]]; pop.fill(a, { r: .95, y: .6 }); pop.fill([[0, -250], [240, 60], [60, 60]], { r: .8, b: .7 }); pop.outline(a, 11, { closed: true }); pop.outline([[0, -250], [60, 60]], 8); }
  pop.restore();
}
function s4(t) {                                                                // mug belayar
  const u = t - 14, drop = 1 - out3(seg(t, 13.75, 14.55));
  pop.begin({ zoom: 1 + .06 * io(seg(t, 14, 18)), x: 0, y: 0, rot: .012 * Math.sin(t * 2.2) });
  ground(T.yellow);
  [[620, .14], [500, .26], [390, .42]].forEach(([r, d]) => pop.fill(ellipsePts(60, -150, r, r, 80), { y: 1, r: d })); pop.fill(ellipsePts(60, -150, 285, 285, 80), T.red);
  cloud(-470 + u * 40, -330, .8); cloud(300 + u * 55, -250, .62);
  [[0, -520], [1, -1250], [2, -1980]].forEach(([k, x0]) => { const x = x0 + 60 + u * 640; if (x > -900 && x < 900) isle(x, 170, k); });
  const lift = drop * -1300;
  waveBand(230 + lift, 70, 240, -t * 260, { b: .5 });
  const bob = Math.sin(t * PI) * 26, rot = .085 * Math.sin(t * PI + 1);
  // wap jadi asap kapal, terseret ke belakang
  if (drop < .6) for (let i = 7; i >= 0; i--) { const q = ((u * .9 + i / 8) % 1), s = .2 + .75 * q; cloud(-60 + 560 * q, -372 + bob - 210 * q ** .7 + 20 * Math.sin(i * 2), s * (1 - .15 * q)); }
  mug({ x: -40, y: 48 + bob + mix(0, 700, drop), s: .98, rot });
  waveBand(410 + lift + bob * .3, 84, 300, -t * 420 + 90, SEA);
  waveBand(590 + lift, 90, 380, -t * 640, { b: 1, r: .35 });
  // percikan di haluan
  for (let i = 0; i < 6; i++) { const q = (u * 1.4 + i / 6) % 1, x = -300 - 190 * q, y = 330 - 300 * q * (1 - q) * (2.2 + i % 3 * .5), r = 20 * (1 - q) + 4; if (drop < .1) { const p = ellipsePts(x, y, r, r, 18); pop.fill(p, T.white); pop.outline(p, 6, { closed: true }); } }
  head('KELILING', 0, -720, 200, T.red, T.blue, seg(t, 14.6, 15), { rot: -.03 }); head('DUNIA!', 0, -500, 230, T.white, T.red, seg(t, 14.9, 15.3), { rot: -.03, fx: 200 });
}
const TILES = [['PAGI', T.yellow, { y: 1, r: .3 }, -1, -1], ['SIANG', T.red, { r: 1, y: .4 }, 1, -1], ['PETANG', { y: 1, r: .55 }, { y: 1, r: .8 }, -1, 1], ['MALAM', T.blue, { b: 1, r: .5 }, 1, 1]];
function s5(t) {                                                                // empat cetakan
  const zo = io(seg(t, 20.9, 22)); pop.begin({ zoom: mix(1.02, 1, zo) });
  ground({ b: .3 });
  TILES.forEach(([name, g, ry, i, j], n) => {
    const p = seg(t, 18 + n * .5, 18.22 + n * .5); if (p <= 0) return; const cx = i * 270, cy = j * 480, k = mix(1.12, 1, out3(p));
    pop.save(); pop.translate(cx, cy); pop.scale(k); const box = rectPts(-270, -480, 540, 960); pop.clip(box); pop.fill(box, g);
    rays(ry, 10, n * .4 + t * .06 * i, 0, 0, 800);
    const hop = 16 * Math.abs(Math.sin((t - n * .5) * PI)); mug({ x: -28, y: 95 - hop, s: .68, rot: .05 * Math.sin(t * PI + n), sealP: 1, shadow: n === 3 ? { b: 1, r: .9 } : ry });
    head(name, 0, -325, 150, n === 0 || n === 2 ? T.red : T.yellow, n === 3 ? T.red : T.blue, seg(t, 18.05 + n * .5, 18.4 + n * .5), { rot: -.03, fx: 90 });
    pop.restore(); pop.save(); pop.translate(cx, cy); pop.outline(box, 16, { closed: true }); pop.restore();
  });
}
function s6(t) {                                                                // mug wira
  const z = mix(1.5, 1, out3(seg(t, 22, 23.1))); pop.begin({ zoom: z, y: mix(120, 0, out3(seg(t, 22, 23.1))) });
  ground(T.red); rays({ r: 1, y: .5 }, 16, t * .05, 0, 50);
  const b = star(0, 60, 610, 470, 18, t * .1); pop.fill(star(16, 80, 610, 470, 18, t * .1), T.blue); pop.fill(b, T.yellow); pop.outline(b, 15, { closed: true });
  pop.fill(ellipsePts(0, 60, 430, 430, 64), { y: 1, r: .2 });
  mug({ x: -50, y: 65, s: 1.08 * (1 + .018 * pulse(t)), rot: -.03, shadow: { y: 1, r: .6 } });
  for (let i = 0; i < 3; i++) { const q = (t * .45 + i / 3) % 1, x = -190 + i * 130, pts = []; for (let k = 0; k <= 16; k++) pts.push([x + 26 * Math.sin(k * .45 + t * 3 + i), -365 - k * 8 - 14 * Math.sin(q * TAU)]); pop.line(pts, 17, { taper: .5 }); }
  screen(() => { head('MUG SMA', 0, -690, 270, T.white, T.blue, seg(t, 22.35, 22.75), { rot: -.03 });
    const p = seg(t, 23.9, 24.25); if (p > 0) { pop.save(); pop.translate(285, 430); pop.rotate(.12); pop.scale(back(p) * (1 + .035 * pulse(t))); const s = star(0, 0, 218, 172, 14); pop.fill(star(12, 12, 218, 172, 14), T.black || { r: 1, b: 1, y: 1 }); pop.fill(s, T.blue); pop.outline(s, 11, { closed: true });
      pop.text('DAPATKAN', 0, -46, { size: 74, fill: T.white, outline: 9, read: 'ajakan:1' }); pop.text('SATU!', 0, 46, { size: 112, fill: T.yellow, outline: 10, read: 'ajakan:2' }); pop.restore(); } });
  [[-420, -330, 24.5], [410, -300, 25], [-430, 330, 25.4], [-380, -60, 26]].forEach(([x, y, a]) => sparkle(x, y, 70, seg(t, a, a + .8)));
}
window.DUR = TL.dur;
window.render = t => {
  (t < 4 ? s1 : t < 10 ? s2 : t < 13.75 ? s3 : t < 18 ? s4 : t < 22 ? s5 : s6)(t); const texts = pop.reads.slice();
  screen(() => subs(t)); pop.reads = texts;
  // plat meluncur ke daftar setiap kali poster baharu dicop
  const c0 = [0, 4, 10, 18, 18.5, 19, 19.5, 22].filter(x => x <= t).pop(), e = Math.exp(-(t - c0) * 9), o = 3 + 16 * e;
  pop.present({ cell: 11, off: [[o * .6, o * .3], [-o * .4, o * .5], [-o * .5, -o * .5]], offMax: 20, age: .05, rough: .08 });
};
window.TEXTS = () => pop.reads.slice();
window.EV = [{ t: 0, type: 'slam' }, { t: .3, type: 'stamp' }, { t: .6, type: 'stamp' }, { t: 1, type: 'pop' }, { t: 4, type: 'slam' }, { t: 4.2, type: 'stamp' }, { t: 4.35, type: 'stamp' }, { t: 5.3, type: 'move', d: 2 }, { t: 9.7, type: 'flip' }, { t: 10, type: 'stamp' }, { t: 10.5, type: 'pour', d: 1.6 }, { t: 12.6, type: 'move', d: 1.2 }, { t: 13.75, type: 'splash' }, { t: 12.9, type: 'sea', d: 6.4 }, { t: 14.6, type: 'stamp' }, { t: 14.9, type: 'stamp' }, { t: 16, type: 'horn' }, ...[18, 18.5, 19, 19.5].map(t => ({ t, type: 'slam' })), { t: 22, type: 'slam' }, { t: 22.35, type: 'stamp' }, { t: 23.9, type: 'slam' }, ...[7.3, 7.7, 8, 8.5, 9, 24.5, 25, 25.4, 26].map(t => ({ t, type: 'ding' }))].sort((a, b) => a.t - b.t);
window.READY = true;
