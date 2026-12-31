// Malam yang dilukis dengan ribuan titik cahaya: bulan, tasik, bukit, nyiur, jeti, orang berdoa dan kunang-kunang.
const W = 1080, H = 1920, g = document.getElementById('c').getContext('2d'), D = await (await fetch('data.json')).json(), TAU = Math.PI * 2;
await Promise.all([document.fonts.load('60px Lora'), document.fonts.load('60px LoraI')]);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (t, a, b) => cl((t - a) / (b - a)), io = k => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
let sd = 7; const rn = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
// —— titik: satu cap bulat lembut bagi setiap warna ——
const cap = (r, gg, b) => { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), G = q.createRadialGradient(32, 32, 0, 32, 32, 32); G.addColorStop(0, `rgba(${mix(r, 255, .55)},${mix(gg, 255, .55)},${mix(b, 255, .5)},1)`); G.addColorStop(.16, `rgba(${r},${gg},${b},.85)`); G.addColorStop(.36, `rgba(${r},${gg},${b},.2)`); G.addColorStop(1, `rgba(${r},${gg},${b},0)`); q.fillStyle = G; q.fillRect(0, 0, 64, 64); return c; };
const EMAS = cap(255, 196, 104), KUNANG = cap(222, 246, 120), DAUN = cap(96, 150, 92), BUKIT = cap(70, 108, 122), BULAN = cap(255, 238, 196), BINTANG = cap(206, 220, 255), AIR = cap(96, 138, 158), KAYU = cap(168, 128, 84);
const BOKEH = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), G = q.createRadialGradient(64, 64, 0, 64, 64, 64); G.addColorStop(0, 'rgba(214,226,120,.5)'); G.addColorStop(.8, 'rgba(214,226,120,.42)'); G.addColorStop(1, 'rgba(214,226,120,0)'); q.fillStyle = G; q.fillRect(0, 0, 128, 128); return c; })();
let K = { x: 0, y: 0, z: 1 }; const px = (x, d) => 540 + (x - 540 - K.x * d) * (1 + (K.z - 1) * d), py = (y, d) => 1240 + (y - 1240 - K.y * d) * (1 + (K.z - 1) * d);
const titik = (c, x, y, r, a) => { if (a < .012 || x < -60 || x > W + 60 || y < -60 || y > H + 60) return; g.globalAlpha = a > 1 ? 1 : a; const s = r * 6; g.drawImage(c, x - s / 2, y - s / 2, s, s); };
const UFUK = 1190;
// bintang
const BT = Array.from({ length: 620 }, () => ({ x: -60 + 1200 * rn(), y: 20 + (UFUK - 90) * rn() ** 1.25, r: 1.0 + 2.6 * rn() ** 5, f: rn() * TAU, s: .5 + 1.4 * rn(), k: rn() }));
// bulan: cakera titik dengan tompok gelap
const BL = { x: 770, y: 285, r: 112 }, BP = []; for (let i = 0; i < 1500; i++) { const a = i * 2.39996, q = Math.sqrt((i + .5) / 1500), x = q * Math.cos(a) + (rn() - .5) * .035, y = q * Math.sin(a) + (rn() - .5) * .035; let m = 1; for (const [u, v, s, d] of [[-.3, -.25, .36, .6], [.22, -.05, .3, .5], [-.1, .4, .28, .45], [.45, .42, .2, .4], [.1, -.55, .2, .35]]) m -= d * Math.exp(-(((x - u) ** 2 + (y - v) ** 2) / s ** 2) * 1.6); BP.push([x, y, Math.max(.22, m) * (.8 + .4 * rn()), rn() * TAU]); }
// bukit: garis puncak padat, badan makin pudar
const rab = (x, a, b, c) => a * Math.sin(x * .0042 + b) + a * .5 * Math.sin(x * .0101 + b * 2.3) + a * .2 * Math.sin(x * .027 + c), BK = []; for (const [y0, a, b, d, n] of [[1075, 62, 1.2, .18, 2600], [1140, 34, 4.1, .3, 2000]]) for (let i = 0; i < n; i++) { const x = -120 + 1320 * rn(), p = i < n * .2 ? 0 : rn() ** 1.5, yy = mix(y0 - rab(x, a, b, 1), UFUK, p) + (rn() - .5) * 7; if (d < .2 && yy > 1140 - rab(x, 34, 4.1, 1) - 6) continue; BK.push([x, yy, d, (p ? .55 * (1 - p) + .06 : .8) * (.6 + .6 * rn()), 1.5 + rn() * .8, rn() * TAU]); }
// lampu rumah jauh di seberang tasik
const LM = Array.from({ length: 11 }, (_, i) => [70 + 90 * i + 50 * rn() + (i > 5 ? 40 : 0), UFUK - 5 - 9 * rn(), rn() * TAU]);
// air tasik
const AR = Array.from({ length: 1900 }, () => { const v = rn() ** 1.5; return { x: -80 + 1240 * rn(), v, y: UFUK + 6 + 520 * v, f: rn() * TAU, s: .4 + rn() }; });
const JL = Array.from({ length: 700 }, () => { const v = rn() ** 1.25; return { v, y: UFUK + 6 + 430 * v, u: (rn() + rn() + rn() - 1.5) / 1.5, f: rn() * TAU }; });
// laluan bertitik daripada lengkung
const jalan = (d, n, jit = 0) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const L = p.getTotalLength(); return Array.from({ length: n }, (_, i) => { const q = p.getPointAtLength(L * (i + .5 * rn()) / n); return [q.x + (rn() - .5) * jit, q.y + (rn() - .5) * jit]; }); };
const licin = p => { let s = `M${p[0]}`; const n = p.length; for (let i = 0; i < n; i++) { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n]; s += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c}`; } return s + 'Z'; };
// orang duduk bersila menghadap bulan, tangan menadah
const OX = 560, OY = 1432, OZ = 1.12, SIL = licin([[-78, 0], [-88, -34], [-76, -92], [-70, -148], [-56, -188], [-30, -206], [-30, -226], [-39, -248], [-37, -266], [-33, -292], [8, -297], [17, -268], [20, -252], [29, -238], [20, -228], [18, -214], [2, -205], [6, -186], [26, -164], [52, -152], [74, -178], [88, -204], [98, -198], [94, -168], [76, -130], [40, -120], [30, -84], [62, -60], [118, -44], [130, -16], [112, 0], [20, 4]]), SP = new Path2D(SIL);
const OG = jalan(SIL, 400, 3.4), OI = []; while (OI.length < 420) { const x = -90 + 224 * rn(), y = -300 * rn(); if (g.isPointInPath(SP, x, y)) OI.push([x, y]); } const SG = jalan('M-34 -266C-14 -258 4 -260 18 -266', 46).concat(jalan('M52 -152C40 -140 24 -136 6 -146C-10 -156 -22 -168 -30 -184', 80), jalan('M-76 -36C-30 -58 30 -52 62 -60', 70));
const TG = [OX + 96 * OZ, OY - 206 * OZ];
// jeti: papan dan tiang
const JT = []; for (let i = 0; i < 900; i++) { const x = -60 + 800 * rn(); JT.push([x, OY + 4 + (i % 2 ? 26 * rn() : 0), i % 2 ? .22 : .75]); } for (const x of [60, 250, 440, 690]) for (let i = 0; i < 70; i++) { const q = rn(); JT.push([x + (rn() < .5 ? -8 : 8) + (rn() - .5) * 3, OY + 30 + 110 * q, .5 * (1 - .7 * q)]); }
// nyiur
const NY = []; for (const [bx, by, tx, ty, z] of [[120, 1480, 205, 975, 1], [20, 1500, 55, 1085, .85]]) { jalan(`M${bx} ${by}C${bx + 10} ${by - 200} ${tx - 40} ${ty + 180} ${tx} ${ty}`, 170, 9).forEach(q => NY.push([q[0], q[1], tx, ty, .34, 0])); for (let k = 0; k < 9; k++) { const a = -Math.PI * (1.12 - k * .155), l = (185 + 40 * rn()) * z; for (let i = 0; i < 95; i++) { const u = rn(), e = [tx + l * u * Math.cos(a), ty + l * u * Math.sin(a) * .75 + (60 + 95 * ((k * 7) % 5) / 4) * z * u * u], dn = rn() * 46 * z * Math.sin(Math.PI * Math.min(1, u * 1.05 + .06)); NY.push([e[0] + dn * .25 * Math.sign(Math.cos(a)), e[1] + (i % 3 ? dn : 0), tx, ty, i % 3 ? .4 : .85, u]); } } }
// rumput hadapan
const RP = []; for (let b = 0; b < 190; b++) { const x = -40 + 1160 * rn(), y = 1960 - 60 * rn(), l = 150 + 250 * rn() ** 1.6 + 120 * Math.abs(x - 540) / 540, c = (rn() - .5) * 130, n = 9 + (l / 22 | 0); for (let i = 0; i < n; i++) RP.push([x, y, l, c, (i + rn() * .6) / n, .3 + .55 * rn(), rn() * TAU]); }
// kunang-kunang: menyala sekejap-sekejap; semakin ramai apabila doa dipanjatkan
const KN = Array.from({ length: 170 }, (_, i) => ({ x: -40 + 1160 * rn(), y: 1010 + 780 * rn(), a: 30 + 70 * rn(), b: 20 + 50 * rn(), p: rn() * TAU, q: .18 + .3 * rn(), w: .22 + .2 * rn(), o: rn(), r: 3 + 2.6 * rn(), k: i / 170, d: .5 + .7 * rn() }));
const BO = Array.from({ length: 16 }, () => ({ x: 1080 * rn(), y: 1480 + 420 * rn(), r: 24 + 46 * rn(), p: rn() * TAU, w: .12 + .14 * rn() }));
// rindu yang berat: titik jatuh perlahan ke air (awal). doa: titik naik dari tangan ke langit.
const JH = Array.from({ length: 70 }, () => ({ x: 60 + 960 * rn(), t0: -5 + 9 * rn(), d: 5 + 3 * rn(), f: rn() * TAU }));
const DO = []; D.teks.slice(1, 7).forEach(([, a, b], k) => { for (let i = 0; i < 150; i++) DO.push({ t0: a + .7 + (b - a - .9) * rn(), d: 5.2 + 2.6 * rn(), x1: 150 + 830 * rn(), y1: 120 + 500 * rn(), c: (rn() - .5) * 300, f: rn() * TAU, r: 2.2 + 1.8 * rn() }); });
let READ = [];
const FN = (s, z) => `${z}px ${s ? 'LoraI' : 'Lora'}`;
const teks = (t, [id, a, b, isi]) => { if (t < a || t > b) return; const L = isi.split('|'), z0 = L[0][0] === '*' ? 92 : 74, baris = L.map(s => [s.replace('*', ''), s[0] === '*']); let z = z0; const lb = () => Math.max(...baris.map(([s, i]) => (g.font = FN(i, z), g.measureText(s).width))); while (lb() > 900) z--; const lh = z * 1.42, w = lb(), y0 = 700 - (baris.length - 1) * lh / 2, out = 1 - io(seg(t, b - .7, b)); g.globalCompositeOperation = 'source-over'; { const q = g.createRadialGradient(540, 700 / .62, 0, 540, 700 / .62, 640); g.save(); g.scale(1, .62); q.addColorStop(0, `rgba(3,6,11,${.62 * out * seg(t, a, a + .8)})`); q.addColorStop(1, 'rgba(3,6,11,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H / .62); g.restore(); }
  let n = 0; g.textBaseline = 'middle'; g.textAlign = 'left'; baris.forEach(([s, it], i) => { g.font = FN(it, z); let x = 540 - g.measureText(s).width / 2; s.split(' ').forEach(k => { const st = a + n++ * .15, u = io(seg(t, st, st + .8)); if (u > 0) { g.globalAlpha = u * out; g.shadowColor = `rgba(255,206,130,${.55 * (1 - .45 * u)})`; g.shadowBlur = 34 - 14 * u; g.fillStyle = it ? '#ffe3ad' : '#fbf1de'; g.fillText(k, x, y0 + i * lh + 14 * (1 - u) - 8 * (1 - out)); g.shadowBlur = 0; } x += g.measureText(k + ' ').width; }); }); g.globalAlpha = 1; if (out > .5 && t > a + (n - 1) * .15 + .3) READ.push({ id, text: L.join(' ').replace(/\*/g, ''), x0: 540 - w / 2, y0: y0 - lh / 2, x1: 540 + w / 2, y1: y0 + (baris.length - .5) * lh }); };
window.DUR = D.dur; window.EV = [];
window.render = t => {
  READ = []; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; const nk = window.KULIT ? 1 : io(seg(t, 5, 38)), kl = window.KULIT ? 0 : Math.max(1 - seg(t, 0, 1.4), 0);
  const dk = io(seg(t, 4, 26)), jh = io(seg(t, 31, 43)); K = { x: 26 * Math.sin(t * .11), y: 0, z: 1.02 + .2 * dk - .2 * jh };
  { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#03060d'); q.addColorStop(.42, '#07111d'); q.addColorStop(.62, '#0d1f2c'); q.addColorStop(.66, '#08151f'); q.addColorStop(1, '#030707'); g.fillStyle = q; g.fillRect(0, 0, W, H); }
  g.globalCompositeOperation = 'lighter'; const bx = px(BL.x, .06), by = py(BL.y, .06); { const q = g.createRadialGradient(bx, by, 60, bx, by, 620); q.addColorStop(0, `rgba(190,200,190,${.2 + .1 * nk})`); q.addColorStop(.3, 'rgba(90,120,130,.09)'); q.addColorStop(1, 'rgba(40,70,90,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); }
  for (const s of BT) { const a = cl((nk * 1.15 + .28 - s.k) * 5) * (.42 + .3 * Math.sin(t * s.s + s.f)) * cl(Math.hypot(s.x - BL.x, s.y - BL.y) / 130 - 1) * cl((UFUK - 60 - s.y) / 260); titik(BINTANG, px(s.x, .05), py(s.y, .05), s.r * 1.5, a * (s.r > 2 ? 1.2 : .85)); }
  for (const [x, y, m, f] of BP) titik(BULAN, bx + x * BL.r, by + y * BL.r, 2.6, m * (.5 + .1 * Math.sin(t * .9 + f)));
  for (const [x, y, d, a, r, f] of BK) titik(BUKIT, px(x, d), py(y, d), r, a * (.6 + .12 * Math.sin(t * .7 + f)));
  for (const [x, y, f] of LM) { const a = .75 + .15 * Math.sin(t * 1.7 + f); titik(EMAS, px(x, .32), py(y, .32), 3.2, a); for (let i = 1; i < 6; i++) titik(EMAS, px(x, .34) + 2.5 * Math.sin(t * 1.6 + i * 1.7 + f), py(UFUK + 8 + i * 12, .36), 2.4, a * .32 * (1 - i / 6)); }
  // air: riak mendatar dan jalur cahaya bulan
  for (const q of AR) { const d = .36 + .5 * q.v; titik(AIR, px(q.x + 7 * Math.sin(t * .5 + q.f), d), py(q.y + 2 * Math.sin(t * q.s + q.f), d), 1.5 + 1.5 * q.v, .3 * (.5 + .5 * Math.sin(t * q.s * 1.3 + q.f)) * (1 - .55 * q.v)); }
  for (const q of JL) { const d = .36 + .4 * q.v, w = 40 + 130 * q.v; titik(BULAN, px(BL.x - 10 + q.u * w + 10 * Math.sin(t * .9 + q.y * .06), d), py(q.y, d), 1.8 + 1.8 * q.v, (.75 - .45 * q.v) * (.35 + .65 * Math.max(0, Math.sin(t * 1.4 + q.f))) * (1 - Math.abs(q.u) * .6)); }
  // rindu jatuh perlahan ke air
  if (t < 13) for (const q of JH) { const u = (t - q.t0) / q.d; if (u < 0 || u > 1.25) continue; const x = q.x + 22 * Math.sin(t * .6 + q.f), ya = UFUK + 40 + 180 * (q.f / TAU), y = mix(120, ya, Math.min(1, u) ** 1.25); if (u < 1) { titik(EMAS, px(x, .5), py(y, .5), 3.4, .7 * Math.sin(Math.PI * cl(u * .95 + .04)) ** .5); } else { const e = (u - 1) / .25; g.globalAlpha = .4 * (1 - e); g.strokeStyle = '#ffd08a'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(px(x, .5), py(ya, .5), 8 + 60 * e, 2 + 13 * e, 0, 0, TAU); g.stroke(); } }
  const an = Math.sin(t * .55) * .012 + Math.sin(t * .23) * .01; for (const [x, y, tx, ty, a, u] of NY) { const s = u * u * 1.5, X0 = x + (y - ty) * -an * 6 * s, Y0 = y + (x - tx) * an * 5 * s; titik(DAUN, px(X0, .72), py(Y0, .72), 2.2, a * .72); }
  // jeti dan orang
  const d = .8, z = 1 + (K.z - 1) * d, ox = px(OX, d), oy = py(OY, d); for (const [x, y, a] of JT) titik(KAYU, px(x, d), py(y, d), 2.1, a * .62);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.save(); g.translate(ox, oy); g.scale(OZ * z, OZ * z); g.fillStyle = '#070b10'; g.fill(SP); g.restore(); g.globalCompositeOperation = 'lighter'; const nf = 2.2 * Math.sin(t * 1.15), P = ([x, y]) => [ox + x * OZ * z, oy + (y - nf * cl(-y / 300)) * OZ * z];
  { const q = g.createRadialGradient(ox, oy - 170, 10, ox, oy - 170, 330); q.addColorStop(0, `rgba(255,190,100,${.1 + .12 * nk})`); q.addColorStop(1, 'rgba(255,170,80,0)'); g.globalAlpha = 1; g.fillStyle = q; g.fillRect(ox - 340, oy - 510, 680, 680); }
  OI.forEach((q, i) => titik(EMAS, ...P(q), 1.7, .2 + .12 * Math.sin(t * 1.1 + i))); OG.forEach((q, i) => titik(EMAS, ...P(q), 2.7, (.72 + .22 * Math.sin(t * 1.3 + i * 2.1)) * (i % 17 ? 1 : 1.3))); SG.forEach((q, i) => titik(EMAS, ...P(q), 1.9, .5));
  // doa naik
  const hx = px(TG[0], d), hy = py(TG[1], d); for (const q of DO) { const u = (t - q.t0) / q.d; if (u < 0 || u > 1) continue; const e = io(u), x = mix(hx, q.x1, e ** 1.4) + q.c * Math.sin(Math.PI * e) * .5 + 12 * Math.sin(t * 1.4 + q.f) * e, y = mix(hy, q.y1, e), a = Math.min(1, u * 9) * (1 - u) ** .55; titik(EMAS, x, y, q.r * (1 + .6 * (1 - u)), a * .9); }
  { const p = D.teks.slice(1, 7).reduce((m, [, a, b]) => Math.max(m, io(seg(t, a, a + 1)) * (1 - io(seg(t, b - .6, b + .8)))), window.KULIT ? 1 : 0); titik(EMAS, hx + 4, hy - 8, 46, .2 * p * (1 + .08 * Math.sin(t * 2.2))); }
  // kunang-kunang; pada akhir berkelip serentak perlahan
  const sr = io(seg(t, 40, 42)) ; for (const q of KN) { const on = cl((nk * 1.1 + .22 - q.k) * 7), a0 = Math.max(0, Math.sin(TAU * (t * q.w + q.o))) ** 4, a1 = (.5 + .5 * Math.sin(TAU * (t - 41 - Math.abs(q.x - 540) / 900) / 3.2)) ** 2, a = mix(a0, a1, sr * .8) * on, x = q.x + q.a * Math.sin(t * q.q + q.p) + 14 * Math.sin(t * q.q * 3.1 + q.p), y = q.y + q.b * Math.sin(t * q.q * 1.3 + q.p * 2); titik(KUNANG, px(x, q.d), py(y, q.d), q.r * 1.8, a * 1.1); titik(KUNANG, px(x, q.d), py(y, q.d), q.r * 7, a * .24); }
  for (const [x, y, l, c, u, a, f] of RP) { const an = Math.sin(t * .6 + x * .006) * 20 + Math.sin(t * 1.1 + f) * 3; titik(DAUN, px(x + (c + an) * u * u, 1.25), py(y - l * u, 1.25) , 3.0, a * .42 * (.5 + .5 * u)); }
  for (const q of BO) { const a = Math.max(0, Math.sin(TAU * t * q.w + q.p)) ** 2 * .3; if (a > .01) { g.globalAlpha = a; g.drawImage(BOKEH, px(q.x + 30 * Math.sin(t * .2 + q.p), 1.4) - q.r, py(q.y, 1.4) - q.r, 2 * q.r, 2 * q.r); } }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; { const q = g.createRadialGradient(540, 900, 720, 540, 960, 1260); q.addColorStop(0, 'rgba(0,2,6,0)'); q.addColorStop(1, 'rgba(0,2,6,.6)'); g.fillStyle = q; g.fillRect(0, 0, W, H); }
  if (window.KULIT) teks(3, ['kulit', 0, 99, '*Rindu itu berat,|*tapi doa itu pengubat.']); else D.teks.forEach(q => teks(t, q));
  const gl = Math.max(kl * .75, seg(t, D.dur - 1.3, D.dur - .1)); if (gl > 0 && !window.KULIT) { g.globalAlpha = 1; g.fillStyle = `rgba(3,5,9,${gl})`; g.fillRect(0, 0, W, H); }
};
window.TEXTS = () => READ.slice(); window.READY = true;
