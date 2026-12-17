// ---------- "Untuk Siapa?" — Cahaya Sunnah Ep. 001, Watercolor Brush ----------
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const TLD = window.TL, PL = {}; TLD.PLACE.forEach(p => PL[p.id] = p);
const LN = TLD.LINES;
const wt = (id, i) => PL[id].t + LN[id].words[i].t0;
const lend = id => PL[id].t + PL[id].dur;
window.DUR = TLD.DUR;
const Q = new URLSearchParams(location.search);

// ---------- scene clock ----------
const T = {};
T.B = PL.V2.t - .7;                 // surau establishing
T.C = PL.DLG1.t - .45;              // Aiman on the veranda
T.D = PL.V4.t - .1;                 // lateral dolly to the back
T.E = PL.DLG2.t - .9;               // two-shot at the ablution area
T.F = lend('DLG3') + .25;           // silence, close on Aiman
T.G = PL.V5.t - .55;                // page turn: the hadith
T.H = PL.V6.t - .45;                // back, warm: scrubbing together
T.I = wt('V6', 13) - .35;           // specimen notes
T.J = PL.V7.t - .55;                // dusk ending

// ---------- palette ----------
const COL = {
  SKY: '#cfe0e6', SKY2: '#a9c6d6', WALL: '#ece6d8', WALLSH: '#b8c0c2', TRIM: '#4f8a6a', TRIM2: '#2f6248', ROOF: '#a8553a', ROOF2: '#7d3a26',
  GOLD: '#d39a3a', GOLD2: '#e8b04a', TILE: '#3f6e95', TILE2: '#86aecb', FLOOR: '#cfdde4', WOOD: '#c49a68', WOOD2: '#8a6440',
  GRASS: '#a9b27a', GRASS2: '#6f8450', PALM: '#5e7d45', PALM2: '#3f5a2e', TRUNK: '#8b7355', METAL: '#8d969b', RED: '#c8442a',
  DUSK1: '#e8a86a', DUSK2: '#b0718a', DUSK3: '#5e5a86',
};

let PAPER_IMG;
const SPR = {};
const EV = []; window.EV = EV;

// ---------- small painting helpers ----------
function wash(c, pts, col, a, passes = 3, jit = 5, seed = 1) {
  withSeed(seed, () => {
    for (let p = 0; p < passes; p++) {
      c.beginPath(); pts.forEach(([x, y], i) => { const xx = x + rnd(-jit, jit) * .4, yy = y + rnd(-jit, jit); i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); });
      c.closePath(); c.fillStyle = rgba(col, a / passes * 1.6); c.fill();
    }
  });
}
const rectP = (x0, y0, x1, y1, n = 6) => { const p = []; for (let i = 0; i <= n; i++) p.push([lerp(x0, x1, i / n), y0]); for (let i = 0; i <= n; i++) p.push([x1, lerp(y0, y1, i / n)]); for (let i = 0; i <= n; i++) p.push([lerp(x1, x0, i / n), y1]); for (let i = 0; i <= n; i++) p.push([x0, lerp(y1, y0, i / n)]); return p; };
function hand(txt, x, y, p, o = {}) {
  if (p <= 0) return;
  ctx.save(); ctx.font = `${o.w || 600} ${o.size || 44}px Caveat`; ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width, x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  ctx.beginPath(); ctx.rect(x0 - 8, y - (o.size || 44), (w + 16) * eo(p), (o.size || 44) * 2); ctx.clip();
  ctx.shadowColor = rgba(PAPER, .95); ctx.shadowBlur = 14; ctx.fillStyle = rgba(o.col || INK, o.a ?? .9); ctx.fillText(txt, x, y); ctx.fillText(txt, x, y);
  ctx.restore();
}
function mono(txt, x, y, a, o = {}) {
  if (a <= 0) return; ctx.save(); ctx.font = `400 ${o.size || 24}px "IBM Plex Mono"`; ctx.letterSpacing = (o.track ?? 4) + 'px';
  ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = rgba(o.col || INK2, a * .85); ctx.fillText(txt, x, y); ctx.restore();
}
function leader(x0, y0, x1, y1, p, bend = 20, a = .75) {
  if (p <= 0) return;
  const pts = qcurve(x0, y0, x1, y1, bend, 16), m = Math.max(1, Math.round(16 * clamp(p)));
  ctx.beginPath(); for (let i = 0; i <= m; i++) i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = rgba(INK, a); ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke();
  if (p >= 1) { ctx.beginPath(); ctx.arc(x1, y1, 4, 0, 7); ctx.fillStyle = rgba(INK, a); ctx.fill(); }
}
function serif(txt, x, y, a, o = {}) {
  if (a <= 0) return; ctx.save(); ctx.font = `${o.italic === false ? '' : 'italic '}${o.w || 500} ${o.size || 48}px "Cormorant Garamond"`;
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = rgba(PAPER, .95); ctx.shadowBlur = 16;
  ctx.fillStyle = rgba(o.col || INK, a * (o.a ?? .88)); ctx.fillText(txt, x, y); ctx.restore();
}
function wrap(txt, font, maxW) {
  ctx.save(); ctx.font = font; const words = txt.split(' '), out = []; let cur = '';
  for (const w of words) { const s = cur ? cur + ' ' + w : w; if (ctx.measureText(s).width > maxW && cur) { out.push(cur); cur = w; } else cur = s; }
  if (cur) out.push(cur); ctx.restore(); return out;
}
// paper-coloured mist rising from the bottom: p 0 → nothing, 1 → blank paper
function mist(p, seed = 3) {
  if (p <= 0) return; if (p >= 1) { ctx.drawImage(PAPER_IMG, 0, 0); return; }
  ctx.save(); const edge = H * (1.15 - p * 1.35);
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 30) ctx.lineTo(x, edge + Math.sin(x * .011 + seed) * 60 + Math.sin(x * .031 + seed * 2) * 25);
  ctx.lineTo(W, H); ctx.closePath(); ctx.clip(); ctx.drawImage(PAPER_IMG, 0, 0); ctx.restore();
  // soft band above the edge
  for (let k = 1; k <= 4; k++) { ctx.save(); ctx.globalAlpha = .22; ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 30) ctx.lineTo(x, edge - k * 40 + Math.sin(x * .013 + seed + k) * 50);
    ctx.lineTo(W, H); ctx.closePath(); ctx.clip(); ctx.drawImage(PAPER_IMG, 0, 0); ctx.restore(); }
}
// a vertical brush-edge wipe: draws fn() only left of a wavy edge moving left→right
function wipe(p, fn, seed = 5) {
  if (p <= 0) return; if (p >= 1) { fn(); return; }
  ctx.save(); const ex = -120 + p * (W + 240);
  ctx.beginPath(); ctx.moveTo(0, 0);
  for (let y = 0; y <= H; y += 30) ctx.lineTo(ex + Math.sin(y * .009 + seed) * 70 + Math.sin(y * .027) * 22, y);
  ctx.lineTo(0, H); ctx.closePath(); ctx.clip(); fn(); ctx.restore();
}
function pageTurn(p, fnNew) {      // a new sheet slides over from the right with a soft shadow
  if (p <= 0) return; const x = W * (1 - eio(p));
  ctx.save(); const g = ctx.createLinearGradient(x - 60, 0, x, 0); g.addColorStop(0, 'rgba(60,45,30,0)'); g.addColorStop(1, 'rgba(60,45,30,.22)');
  ctx.fillStyle = g; ctx.fillRect(x - 60, 0, 60, H);
  ctx.beginPath(); ctx.rect(x, 0, W - x, H); ctx.clip(); ctx.translate(x * .15, 0); fnNew(); ctx.restore();
}

// ---------- world 2: veranda (left) → corner → ablution area (right), ground-level ----------
const WX0 = -400, WX1 = 2700, FLOOR_Y = 1420;
function buildWorld2(warm) {
  const cvs = document.createElement('canvas'); cvs.width = WX1 - WX0; cvs.height = H; const c = cvs.getContext('2d'); c.translate(-WX0, 0);
  withSeed(warm ? 811 : 801, () => {
    // sky
    const g = c.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, rgba(COL.SKY2, .7)); g.addColorStop(1, rgba(COL.SKY, .25)); c.fillStyle = g; c.fillRect(WX0, 0, WX1 - WX0, 700);
    // palms far right and left
    for (const [px, py, ph] of [[1500, 400, 330], [2380, 420, 380], [-250, 330, 300], [900, 330, 260]]) palm(c, px, py, ph, 0.8);
    // surau front wall (veranda)
    wash(c, rectP(WX0, 420, 1260, FLOOR_Y), COL.WALL, .95, 3, 4);
    wash(c, rectP(WX0, 420, 1260, 520), COL.WALLSH, .5, 3, 6);                    // shadow under the eave
    wash(c, [[WX0, 300], [1300, 300], [1330, 430], [WX0, 430]], COL.ROOF, .85, 3, 5);  // eave
    drawS(c, mk(qcurve(WX0, 430, 1330, 430, 0, 30), 8, COL.ROOF2, { prof: 'even', nb: 3 }));
    for (const wx of [-120, 680]) {   // windows with green frames
      wash(c, rectP(wx, 620, wx + 300, 1040), '#9fb7ad', .55, 3, 4);
      for (const [a, b] of [[[wx, 620], [wx + 300, 620]], [[wx + 300, 620], [wx + 300, 1040]], [[wx + 300, 1040], [wx, 1040]], [[wx, 1040], [wx, 620]], [[wx + 150, 620], [wx + 150, 1040]]])
        drawS(c, mk(qcurve(a[0], a[1], b[0], b[1], 0, 8), 14, COL.TRIM, { prof: 'even', nb: 3 }));
      for (let i = 1; i < 5; i++) drawS(c, mk(qcurve(wx + 10, 620 + i * 84, wx + 290, 620 + i * 84, 0, 8), 4, COL.TRIM2, { prof: 'even', nb: 0, a: .5 }));
    }
    for (const px of [330, 1180]) {   // white pillars with ink edges
      wash(c, rectP(px - 34, 430, px + 34, FLOOR_Y), '#f5f1e6', .95, 2, 2);
      drawS(c, mk(qcurve(px + 34, 440, px + 34, FLOOR_Y, 0, 10), 5, COL.WALLSH, { prof: 'even', nb: 0, a: .9 }));
      drawS(c, mk(qcurve(px - 34, 440, px - 34, FLOOR_Y, 0, 10), 3, INK2, { prof: 'even', nb: 0, a: .35 }));
    }
    wash(c, rectP(WX0, 1300, 1260, 1340), COL.TRIM, .7, 2, 2);                    // green dado band
    // veranda floor (planks)
    wash(c, rectP(WX0, FLOOR_Y - 10, 1300, 1600), COL.WOOD, .7, 3, 3);
    for (let y = FLOOR_Y + 30; y < 1600; y += 42) drawS(c, mk(qcurve(WX0, y, 1300, y + rnd(-3, 3), 0, 20), 3, COL.WOOD2, { prof: 'even', nb: 0, a: .45 }));
    drawS(c, mk(qcurve(WX0, 1600, 1300, 1600, 0, 20), 9, COL.WOOD2, { prof: 'even', nb: 3 }));
    wash(c, rectP(WX0, 1600, 1300, 1920), COL.GRASS, .45, 3, 8);
    // corner
    wash(c, rectP(1260, 300, 1330, 1600), COL.WALLSH, .8, 3, 2);
    // ablution area: upper wall, lattice window, tiles, taps, floor
    wash(c, rectP(1330, 470, WX1, 860), COL.WALL, .9, 3, 4);
    wash(c, [[1330, 380], [WX1, 380], [WX1, 470], [1330, 470]], COL.ROOF, .8, 3, 4);
    const lx0 = 1690, lx1 = 2130;
    wash(c, rectP(lx0, 520, lx1, 800), '#d9c9a8', .6, 2, 3);
    for (let i = 0; i <= 8; i++) { drawS(c, mk(qcurve(lx0 + i * 55, 520, lx0 + i * 55 - 40, 800, 0, 6), 6, COL.WOOD2, { prof: 'even', nb: 0, a: .7 })); drawS(c, mk(qcurve(lx0 + i * 55 - 40, 520, lx0 + i * 55, 800, 0, 6), 6, COL.WOOD2, { prof: 'even', nb: 0, a: .7 })); }
    for (const [a, b] of [[[lx0, 520], [lx1, 520]], [[lx1, 520], [lx1, 800]], [[lx1, 800], [lx0, 800]], [[lx0, 800], [lx0, 520]]]) drawS(c, mk(qcurve(a[0], a[1], b[0], b[1], 0, 8), 16, COL.WOOD2, { prof: 'even', nb: 4 }));
    for (let x = 1330; x < WX1; x += 76) for (let y = 860; y < FLOOR_Y; y += 76) wash(c, rectP(x + 3, y + 3, x + 73, y + 73, 2), rnd() < .5 ? COL.TILE : '#4b7ba3', rnd(.45, .62), 2, 2);
    drawS(c, mk(qcurve(1330, 1040, WX1, 1040, 0, 30), 12, COL.METAL, { prof: 'even', nb: 4 }));
    for (let x = 1450; x < WX1; x += 230) { drawS(c, mk(qcurve(x, 1040, x, 1090, 0, 4), 12, COL.METAL, { prof: 'even', nb: 2 })); drawS(c, mk(qcurve(x, 1090, x + 26, 1104, -4, 4), 10, COL.METAL, { prof: 'even', nb: 2 })); drawS(c, mk(qcurve(x - 4, 1046, x + 6, 1046, 0, 2), 4, '#eef3f5', { prof: 'even', nb: 0, a: .8 })); }
    wash(c, rectP(1330, FLOOR_Y - 6, WX1, 1640), COL.FLOOR, .8, 3, 3);
    for (let x = 1330; x < WX1; x += 110) drawS(c, mk(qcurve(x, FLOOR_Y, x - 40, 1640, 0, 6), 2.4, COL.TILE2, { prof: 'even', nb: 0, a: .7 }));
    for (let y = FLOOR_Y + 60; y < 1640; y += 70) drawS(c, mk(qcurve(1330, y, WX1, y, 0, 20), 2.4, COL.TILE2, { prof: 'even', nb: 0, a: .7 }));
    drawS(c, mk(qcurve(1330, 1640, WX1, 1640, 0, 30), 9, COL.TILE, { prof: 'even', nb: 3 }));
    wash(c, rectP(1330, 1640, WX1, 1920), COL.GRASS, .4, 3, 8);
    drawS(c, mk(qcurve(WX0, 300, WX1, 300, 0, 40), 4, INK2, { prof: 'even', nb: 0, a: .25 }));
  });
  return cvs;
}
function palm(c, x, y, h, s) {
  const top = [x + h * .12, y - h];
  drawS(c, mk(qcurve(x, y, top[0], top[1], -h * .08, 14), 26 * s, COL.TRUNK, { prof: 'trunk', nb: 6 }));
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * .38 + rnd(-.1, .1), L = rnd(170, 240) * s;
    const end = [top[0] + Math.cos(a) * L, top[1] + Math.sin(a) * L * .55 + L * .35];
    drawS(c, mk(qcurve(top[0], top[1], end[0], end[1], -30, 12), 30 * s, i % 2 ? COL.PALM : COL.PALM2, { prof: 'leaf', nb: 5, a: .85 }));
  }
}
// camera on world 2
function cam2(t) {
  // keyframes: x centre, y centre, zoom
  const K = [
    [T.C, 560, 1060, 1.08], [T.D - .2, 560, 1030, 1.18], [T.D + .4, 620, 1040, 1.06], [PL.V4.t + 5.0, 1880, 1080, 1.0], [T.E, 1880, 1080, 1.0],
    [T.E + 1.2, 1760, 1080, 1.0], [PL.DLG3.t, 1760, 1080, 1.0], [PL.DLG3.t + 1.8, 1800, 1060, 1.06], [T.F - .3, 1790, 1060, 1.06],
    [T.F + 1.3, 1560, 880, 1.9], [T.G + .2, 1560, 860, 2.0],
  ];
  const kx = monotone(K.map(k => [k[0], k[1]])), ky = monotone(K.map(k => [k[0], k[2]])), kz = monotone(K.map(k => [k[0], k[3]]));
  return [kx(t), ky(t), kz(t)];
}
function cam2H(t) {   // warm return: pull back from a close two-shot
  const p = eio(seg(t, T.H, T.I - .3));
  return [lerp(1860, 1860, p), lerp(1180, 1080, p), lerp(1.3, 1.0, p)];
}
function applyCam(cx, cy, z) { ctx.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z); }

// ---------- poses ----------
const env = (id, t) => { const L = LN[id], e = L.env; if (!e) return 0; const i = Math.floor((t - PL[id].t) * 30); return i >= 0 && i < e.length ? e[i] : 0; };
const talk = (id, t) => { const v = env(id, t); return v > .12 ? .3 + v * .7 : 0; };
const blinkAt = (t, ph = 0) => { const u = (t + ph) % 3.7; return u < .12 ? 1 : 0; };
function aimanVeranda(t) {     // standing on the veranda, phone up, broom in the back hand
  const sw = Math.sin(t * 3.1), vlog = seg(t, PL.DLG1.t - .2, PL.DLG1.t + .3) * (1 - seg(t, lend('DLG1') + .1, lend('DLG1') + .6));
  const phoneT = [lerp(150, 175, vlog), lerp(-470, -560, vlog)];
  return {
    who: 'aiman', x: 560, y: FLOOR_Y + 40, h: 640, f: 1, lean: .02 * sw,
    look: { turn: .8, tilt: -.05 * vlog + .06 * (1 - vlog), up: vlog * .4, dx: 1 },
    face: { smile: .5 + .4 * vlog, mouth: talk('DLG1', t), blink: blinkAt(t), brow: .6 * vlog + .2 },
    armF: { t: phoneT, bend: 1 }, prop: 'phone', glow: .9, phoneRot: -.25,
    armB: { t: [-60 + sw * 18, -330], bend: -1, side: -10 }, propB: 'broom', sweep: sw * 40,
  };
}
function hamidScrub(t, x, f, pause = 0, lookUp = 0) {
  const sc = Math.sin(t * 6.2) * (1 - pause);
  return {
    who: 'hamid', x, y: FLOOR_Y + 70, h: 600, f, kneel: 1, lean: lerp(.9, .45, lookUp),
    look: { turn: lerp(.55, .95, lookUp), tilt: lerp(.25, -.15, lookUp), up: lookUp },
    face: { smile: lerp(.25, .75, lookUp), mouth: talk('DLG3', t), blink: blinkAt(t, 1.3), brow: lookUp * .4 },
    armF: { t: [lerp(210 + sc * 55, 150, lookUp), lerp(-20, -150, lookUp)], bend: 1 }, prop: 'brush', brushDir: lerp(0, -.6, lookUp),
    armB: { t: [lerp(120, 40, lookUp), lerp(-40, -160, lookUp)], bend: 1, side: -10 },
  };
}

// ---------- scene A: two works on one page ----------
function sceneA(t) {
  const pT = seg(t, .3, 3.0), pB = seg(t, 1.6, 4.2);
  // vignette washes
  ctx.save(); ctx.globalAlpha = ss(seg(t, .2, 1.2)); wash(ctx, ellipseP(540, 560, 430, 330), '#a9c7e0', .35, 3, 10, 11); ctx.restore();
  ctx.save(); ctx.globalAlpha = ss(seg(t, 1.5, 2.5)); wash(ctx, ellipseP(540, 1330, 430, 330), COL.GOLD2, .32, 3, 10, 12); ctx.restore();
  // figures (painted in by alpha + wipe)
  const a = aimanVeranda(PL.DLG1.t + 1 + t); a.x = 520; a.y = 860; a.h = 520; a.face.mouth = 0;
  wipe(pT, () => person(ctx, a), 21);
  const hm = hamidScrub(t, 600, -1); hm.y = 1600; hm.h = 470;
  wipe(pB, () => person(ctx, hm), 22);
  // notes
  hand('menyapu', 760, 300, seg(t, 2.2, 3.0), { size: 50 }); leader(790, 335, 640, 520, seg(t, 2.0, 2.6), -20);
  hand('menyental', 140, 1090, seg(t, 3.3, 4.1), { size: 50 }); leader(200, 1125, 360, 1330, seg(t, 3.1, 3.7), 20);
  const qa = seg(t, wt('V1', 10) - .2, wt('V1', 10) + .8);
  hand('nilainya sama?', 540, 960, qa, { size: 74, align: 'center', col: INK2 });
  mist(seg(t, T.B - .9, T.B + .3), 4);
}
const ellipseP = (cx, cy, rx, ry, n = 40) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * 6.283) * rx, cy + Math.sin(i / n * 6.283) * ry]);

// ---------- scene B: the surau paints itself ----------
let SURAU;
function buildSurau() {
  const I = [];
  withSeed(901, () => {
    const Wsh = (pts, col, a) => I.push({ w: pts, col, a, seed: I.length + 1 });
    const St = (pts, w, col, o) => I.push({ s: mk(pts, w, col, o) });
    Wsh([[0, 0], [W, 0], [W, 900], [0, 900]], COL.SKY, .35);
    Wsh([[0, 1380], [W, 1350], [W, H], [0, H]], COL.GRASS, .55);
    // upper storey + roofs (structure first)
    Wsh(rectP(250, 1000, 830, 1390), COL.WALL, .95);
    Wsh(rectP(330, 780, 750, 1000), COL.WALL, .95);
    Wsh([[180, 1010], [900, 1010], [800, 900], [280, 900]], COL.ROOF, .9);
    Wsh([[280, 790], [800, 790], [700, 640], [380, 640]], COL.ROOF, .9);
    St(qcurve(180, 1012, 900, 1012, 0, 20), 8, COL.ROOF2, { prof: 'even', nb: 3 });
    St(qcurve(280, 792, 800, 792, 0, 20), 8, COL.ROOF2, { prof: 'even', nb: 3 });
    Wsh(ellipseP(540, 600, 58, 54), COL.GOLD, .95);
    St(qcurve(540, 548, 540, 488, 0, 6), 6, COL.GOLD, { prof: 'tip', nb: 0 });
    St(qcurve(520, 640, 560, 640, 0, 4), 10, COL.ROOF2, { prof: 'even', nb: 0 });
    // trims, windows, door, steps
    St(qcurve(250, 1340, 830, 1340, 0, 20), 18, COL.TRIM, { prof: 'even', nb: 4 });
    for (const x of [300, 420, 650, 770]) { I.push({ w: rectP(x - 30, 1080, x + 30, 1230), col: '#7ea595', a: .8, seed: x }); St(qcurve(x - 30, 1080, x + 30, 1080, -10, 6), 8, COL.TRIM, { prof: 'even', nb: 2 }); }
    I.push({ w: rectP(500, 1120, 580, 1340), col: COL.WOOD2, a: .85, seed: 77 });
    for (const x of [400, 540, 680]) I.push({ w: rectP(x - 26, 860, x + 26, 960), col: '#7ea595', a: .75, seed: x + 5 });
    for (let i = 0; i < 3; i++) St(qcurve(470 - i * 10, 1352 + i * 14, 610 + i * 10, 1352 + i * 14, 0, 6), 10, '#c9c2b0', { prof: 'even', nb: 2 });
    St(qcurve(250, 1000, 250, 1390, 0, 10), 4, INK2, { prof: 'even', nb: 0, a: .4 });
    St(qcurve(830, 1000, 830, 1390, 0, 10), 6, COL.WALLSH, { prof: 'even', nb: 0, a: .8 });
    // path, palms, villagers as tiny painted figures (no faces at this scale)
    I.push({ w: [[500, 1400], [580, 1400], [700, 1920], [380, 1920]], col: '#d9c8a6', a: .6, seed: 88 });
    I.push({ palm: [90, 1420, 820, 1.0] }); I.push({ palm: [1000, 1450, 900, 1.05] }); I.push({ palm: [180, 1460, 520, .7] });
  });
  return I;
}
function drawItems(c, I, p) {
  const N = I.length;
  I.forEach((it, j) => {
    const q = clamp((p - j / N * .85) / .2); if (q <= 0) return;
    if (it.w) { c.save(); c.globalAlpha = ss(q); wash(c, it.w, it.col, it.a, 3, 5, it.seed); c.restore(); }
    else if (it.s) drawS(c, it.s, q);
    else if (it.palm) { c.save(); c.globalAlpha = ss(q); withSeed(it.palm[0] * 7, () => palm(c, ...it.palm)); c.restore(); }
  });
}
function villagers(c, t, alpha) {
  if (alpha <= 0) return;
  c.save(); c.globalAlpha = alpha;
  const F = [[140, 1560, 'hamid', 1, .0], [880, 1600, 'hamid', -1, 1.2], [700, 1520, 'aiman', -1, 2.1]];
  for (const [x, y, who, f, ph] of F) {
    const P = { who, x: x + Math.sin(t * .8 + ph) * 12, y, h: 190, f, walk: t * 4 + ph, look: { turn: .8 }, face: { smile: .4 }, armF: { t: [40, -300], bend: 1 }, armB: { t: [-30, -320], bend: -1 } };
    person(c, P);
  }
  c.restore();
}
function sceneB(t) {
  const u = t - T.B, z = lerp(1.12, 1.0, eio(seg(t, T.B, T.C + .5)));
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  if (u < 3.2) drawItems(ctx, SURAU, seg(u, .0, 3.0)); else ctx.drawImage(SPR.surau, 0, 0);
  villagers(ctx, t, ss(seg(u, 1.6, 2.6)));
  ctx.restore();
  mono('SABTU · 8 PAGI', 70, 150, ss(seg(u, .8, 1.6)), { size: 26 });
  hand('Surau Nur Cahaya', 70, 205, seg(u, 1.2, 2.2), { size: 50 });
}

// ---------- scenes C–F: world 2 ----------
function hearts(t) {
  const t0 = PL.DLG1.t + .6, t1 = lend('V3');
  for (let i = 0; i < 10; i++) {
    const s = t0 + i * .55, u = (t - s) / 2.4; if (u < 0 || u > 1 || s > t1) continue;
    const x = 760 + Math.sin(i * 2.3) * 70 + u * 40, y = 860 - u * 380, sz = 18 + (i % 3) * 6, a = Math.sin(u * Math.PI) * .85;
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.fillStyle = rgba(C.PBLUE, .9);
    ctx.beginPath(); ctx.moveTo(0, sz * .3); ctx.bezierCurveTo(-sz, -sz * .5, -sz * .3, -sz * 1.1, 0, -sz * .4); ctx.bezierCurveTo(sz * .3, -sz * 1.1, sz, -sz * .5, 0, sz * .3); ctx.fill(); ctx.restore();
  }
  if (t > t0 && t < t1 + .5) {   // like counter
    const n = Math.floor(clamp((t - t0) / (t1 - t0)) * 128); mono('♥ ' + n, 790, 470, ss(seg(t, t0, t0 + .5)) * (1 - ss(seg(t, t1, t1 + .5))), { size: 30, col: '#3f6f9a', track: 2 });
  }
}
function dust(t) {    // dust left behind by careless sweeping
  const a = ss(seg(t, PL.V3.t + 1.5, PL.V3.t + 2.5));
  if (a <= 0) return;
  withSeed(55, () => { for (let i = 0; i < 26; i++) { const x = rnd(240, 470), y = rnd(1450, 1560); ctx.fillStyle = rgba('#8a7a62', a * rnd(.3, .6)); ctx.beginPath(); ctx.ellipse(x, y, rnd(3, 8), rnd(2, 4), 0, 0, 7); ctx.fill(); } });
  for (let i = 0; i < 3; i++) withSeed(60 + i, () => drawS(ctx, mk(qcurve(300 + i * 50, 1500 + i * 14, 340 + i * 50, 1490 + i * 16, 8, 5), 16, '#b08a50', { prof: 'leaf', nb: 0, a: .8 }), a));
}
function bucket(x, y) {
  withSeed(66, () => {
    wash(ctx, [[x - 60, y - 110], [x + 60, y - 110], [x + 48, y], [x - 48, y]], COL.RED, .85, 3, 3);
    wash(ctx, ellipseP(x, y - 110, 60, 14), '#e9f1f4', .9, 2, 2);
    drawS(ctx, mk(qcurve(x - 56, y - 110, x + 56, y - 110, 0, 8), 5, '#8d2e1c', { prof: 'even', nb: 0 }));
    drawS(ctx, mk(qcurve(x - 50, y - 116, x + 50, y - 116, 60, 12), 4, '#8d2e1c', { prof: 'even', nb: 0, a: .7 }));
  });
}
function water(t, x0, x1, y) {     // glints on wet tiles
  for (let i = 0; i < 14; i++) { const x = lerp(x0, x1, hash(i * 3.1)), yy = y + hash(i * 7.7) * 90, a = .35 + .35 * Math.sin(t * 2 + i); ctx.fillStyle = rgba('#ffffff', a); ctx.beginPath(); ctx.ellipse(x, yy, 10 + hash(i) * 16, 3, 0, 0, 7); ctx.fill(); }
}
function aimanWalkIn(t) {     // enters from the corner and stops at the doorway
  const u = seg(t, T.E - .2, T.E + 1.6), x = lerp(1240, 1530, eo(u)), walking = u < 1;
  const ask = seg(t, PL.DLG2.t - .3, PL.DLG2.t + .2), heard = seg(t, PL.DLG3.t + .3, PL.DLG3.t + 1.0);
  return {
    who: 'aiman', x, y: FLOOR_Y + 40, h: 640, f: 1, walk: walking ? t * 7.5 : 0,
    look: { turn: .9, tilt: .1 * ask - .05 * heard, up: 0, dx: 1 },
    face: { smile: lerp(.5, .1, ask) + .2 * heard, mouth: talk('DLG2', t), blink: blinkAt(t, .4), brow: -.6 * ask * (1 - heard) + .2 * heard },
    armF: { t: [lerp(120, 150, ask), lerp(-330, -380, ask)], bend: 1 }, prop: 'phone', glow: .8, phoneRot: .25,
    armB: { t: [-40, -330], bend: -1, side: -10 },
  };
}
function aimanClose(t) {      // F: the turn — pride fades, he lowers the phone
  const P = aimanWalkIn(t), u = seg(t, T.F - .1, T.G - .3);
  P.x = 1530; P.walk = 0; P.face.mouth = 0;
  P.face.smile = lerp(.35, -.05, ss(seg(u, .0, .4)));
  P.face.brow = lerp(.2, -.5, ss(seg(u, .1, .45)));
  P.face.blink = (u > .25 && u < .29) || (u > .36 && u < .40) ? 1 : 0;
  P.look.tilt = lerp(.05, .2, ss(seg(u, .4, .9))); P.look.dx = lerp(1, -1, ss(seg(u, .2, .5)));
  const low = ss(seg(u, .5, .95));
  P.armF.t = [lerp(150, 70, low), lerp(-380, -150, low)]; P.glow = lerp(.9, 0, ss(seg(u, .55, .9))); P.phoneRot = lerp(.25, 1.2, low);
  return P;
}
function sceneW2(t) {
  const [cx, cy, z] = cam2(t);
  ctx.save(); applyCam(cx, cy, z);
  ctx.drawImage(SPR.w2, WX0, 0);
  if (t < T.E + 2) dust(t);
  water(t, 1700, 2250, FLOOR_Y + 20);
  bucket(2170, FLOOR_Y + 60);
  // Hamid at the back, alone; later looks up
  const lookUp = ss(seg(t, PL.DLG2.t + 2.4, PL.DLG3.t + .2)), pause = ss(seg(t, PL.DLG2.t + 1.6, PL.DLG2.t + 2.6));
  person(ctx, hamidScrub(t, 1990, -1, pause, lookUp));
  if (t < T.E) { person(ctx, aimanVeranda(t)); hearts(t); }
  else if (t < T.F) person(ctx, aimanWalkIn(t));
  else person(ctx, aimanClose(t));
  ctx.restore();
  // warm light enters as the blue fades (F)
  const gw = ss(seg(t, T.F + .6, T.G)); if (gw > 0) { const g = ctx.createRadialGradient(540, 900, 50, 540, 900, 900); g.addColorStop(0, rgba(COL.GOLD2, .28 * gw)); g.addColorStop(1, rgba(COL.GOLD2, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  // notes
  if (t < T.D + 1) { const a = 1 - ss(seg(t, T.D - .3, T.D + .4)); ctx.globalAlpha = a; hand('skrin', 860, 640, seg(t, wt('V3', 8) - .3, wt('V3', 8) + .4), { size: 48 }); ctx.globalAlpha = 1; }
  { const t0 = wt('V4', 7) - .2, a = 1 - ss(seg(t, T.E - .2, T.E + .4)); if (t > t0 && a > 0) { ctx.globalAlpha = a; hand('seorang diri', 180, 520, seg(t, t0, t0 + .9), { size: 56 }); leader(330, 560, 640, 820, seg(t, t0 + .2, t0 + .8), 30); ctx.globalAlpha = 1; } }
}
// ---------- scene H: warm return, scrubbing together ----------
function sceneH(t) {
  const [cx, cy, z] = cam2H(t);
  ctx.save(); applyCam(cx, cy, z);
  ctx.drawImage(SPR.w2warm, WX0, 0);
  water(t, 1650, 2250, FLOOR_Y + 20); bucket(2240, FLOOR_Y + 60);
  const pat = ss(seg(t, T.H + .3, T.H + 1.0)) * (1 - ss(seg(t, T.H + 2.3, T.H + 3.0)));
  const A = { who: 'aiman', x: 1620, y: FLOOR_Y + 70, h: 560, f: 1, kneel: 1, lean: .8, look: { turn: .8, tilt: .2, up: pat * .5 },
    face: { smile: .55 + .3 * pat, mouth: 0, blink: blinkAt(t, 2), brow: .3 }, armF: { t: [210 + Math.sin(t * 6.4 + 1) * 50, -20], bend: 1 }, prop: 'brush', brushDir: 0, armB: { t: [120, -40], bend: 1, side: -10 } };
  const Hm = hamidScrub(t, 2110, -1, pat, pat * .6);
  const sh = rigToWorld(A, 10, -430);
  if (pat > 0) { const loc = worldToRig(Hm, sh[0], sh[1]); Hm.armF = { t: lerpv(Hm.armF.t, loc, pat), bend: 1 }; Hm.prop = pat > .5 ? null : 'brush'; }
  Hm.face.mouth = 0; Hm.face.smile = .7;
  person(ctx, A); person(ctx, Hm);
  ctx.restore();
  const g = ctx.createRadialGradient(540, 1000, 60, 540, 1000, 1000); g.addColorStop(0, rgba(COL.GOLD2, .22)); g.addColorStop(1, rgba(COL.GOLD2, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  { const t0 = wt('V6', 0) - .1, t1 = T.I; if (t > t0 && t < t1) { const a = 1 - ss(seg(t, t1 - .6, t1)); ctx.globalAlpha = a; hand('niat = tujuan di dalam hati', 540, 300, seg(t, t0, t0 + 1.4), { size: 58, align: 'center' }); ctx.globalAlpha = 1; } }
  { const t0 = wt('V6', 6) - .1, t1 = T.I; if (t > t0 && t < t1) { const a = 1 - ss(seg(t, t1 - .6, t1)); ctx.globalAlpha = a; mono('KERJA SAMA · GANJARAN IKUT NIAT', 540, 390, ss(seg(t, t0, t0 + .8)) * a, { size: 24, align: 'center' }); ctx.globalAlpha = 1; } }
}

// ---------- scene G: the hadith ----------
const AR_INTRO = 'عَنْ عُمَرَ بْنِ الْخَطَّابِ رَضِيَ اللَّهُ عَنْهُ قَالَ: سَمِعْتُ رَسُولَ اللَّهِ ﷺ يَقُولُ:';
const AR = ['إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ،', 'وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى،', 'فَمَنْ كَانَتْ هِجْرَتُهُ إِلَى دُنْيَا يُصِيبُهَا،', 'أَوْ إِلَى امْرَأَةٍ يَنْكِحُهَا،', 'فَهِجْرَتُهُ إِلَى مَا هَاجَرَ إِلَيْهِ'];
const MS = [
  [6, '"Sesungguhnya setiap amalan itu bergantung pada niat,'],
  [13, 'dan sesungguhnya bagi setiap orang itu apa yang dia niatkan.'],
  [23, 'Maka sesiapa yang hijrahnya kerana dunia yang ingin diperolehinya,'],
  [32, 'atau kerana wanita yang ingin dinikahinya,'],
  [38, 'maka hijrahnya itu adalah kepada apa yang dia berhijrah kepadanya."'],
];
let FRAME_G;
function sceneG(t) {
  ctx.drawImage(PAPER_IMG, 0, 0);
  const u = t - T.G;
  // a drop falls and blooms into gold
  const dropY = lerp(-40, 625, ei(seg(u, .2, .9)));
  if (u > .2 && u < .95) { ctx.fillStyle = rgba(COL.TILE2, .9); ctx.beginPath(); ctx.ellipse(540, dropY, 12, 18, 0, 0, 7); ctx.fill(); }
  const bloom = eo(seg(u, .9, 2.6));
  if (bloom > 0) { ctx.save(); ctx.globalAlpha = .38 * bloom; wash(ctx, ellipseP(540, 625, 100 + 300 * bloom, 80 + 250 * bloom), COL.GOLD2, .45, 3, 14, 31); ctx.globalAlpha = .3 * bloom; wash(ctx, ellipseP(540, 625, 50 + 170 * bloom, 40 + 140 * bloom), COL.GOLD, .4, 3, 10, 32); ctx.restore(); }
  serif('Sabda Rasulullah ﷺ', 540, 175, ss(seg(u, 1.0, 1.8)), { size: 54 });
  // painted gold frame
  ctx.save(); const fp = seg(u, 1.4, 3.0); for (let i = 0; i < FRAME_G.length; i++) drawS(ctx, FRAME_G[i], clamp(fp * 4 - i)); ctx.restore();
  // Arabic, written right → left
  ctx.save(); ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '400 34px Amiri'; ctx.fillStyle = rgba(INK2, .8 * ss(seg(u, 1.8, 2.6))); ctx.fillText(AR_INTRO, 540, 330);
  const tA = wt('V5', 6) - .6;
  AR.forEach((s, i) => {
    const p = seg(t, tA + i * 1.1, tA + i * 1.1 + 1.6); if (p <= 0) return;
    const y = 450 + i * 118; ctx.font = '700 64px Amiri';
    const w = ctx.measureText(s).width; ctx.save(); ctx.beginPath(); ctx.rect(540 + w / 2 + 10 - (w + 20) * eo(p), y - 75, (w + 20) * eo(p), 150); ctx.clip();
    ctx.shadowColor = rgba(PAPER, .9); ctx.shadowBlur = 10; ctx.fillStyle = rgba('#3a2a1c', .95); ctx.fillText(s, 540, y); ctx.restore();
  });
  ctx.restore();
  // Malay translation, line by line with the voice
  const font = 'italic 500 46px "Cormorant Garamond"'; let y = 1090;
  MS.forEach(([wi, s]) => {
    const t0 = wt('V5', wi) - .15, a = ss(seg(t, t0, t0 + .5));
    const lines = wrap(s, font, 940);
    lines.forEach((l, k) => { if (a > 0) serif(l, 540, y + k * 56 + (1 - a) * 10, a, { size: 46 }); });
    y += lines.length * 56 + 22;
  });
  // reference card + gold seal
  const tr = wt('V5', 48) - .2, ar = ss(seg(t, tr, tr + .6));
  if (ar > 0) {
    withSeed(41, () => drawS(ctx, mk(qcurve(240, 1665, 840, 1665, 0, 20), 4, COL.GOLD, { prof: 'even', nb: 2 }), seg(t, tr, tr + .6)));
    mono('RIWAYAT AL-BUKHARI, NO. 1', 540, 1715, ar, { size: 28, align: 'center' });
    mono("KITAB BAD' AL-WAHY · PERAWI: UMAR BIN AL-KHATTAB RA", 540, 1762, ar, { size: 19, align: 'center', track: 2 });
  }
  // bottom note: separates the hadith from the story
  mono('— teks hadis —', 540, 1850, ss(seg(u, 2.5, 3.2)) * .7, { size: 20, align: 'center' });
}
// ---------- scene I: three notes and the question ----------
let SPEC;
function buildSpecimens() {
  const book = [], tools = [], bowl = [];
  withSeed(501, () => {
    // open book with pencil
    book.push(mk(qcurve(-150, 10, 0, 30, -10, 10), 70, '#e9e0c8', { prof: 'even', nb: 4, a: .95 }));
    book.push(mk(qcurve(0, 30, 150, 10, -10, 10), 70, '#e9e0c8', { prof: 'even', nb: 4, a: .95 }));
    book.push(mk(qcurve(-160, 50, 0, 66, -8, 10), 10, '#8a5a3c', { prof: 'even', nb: 2 }));
    book.push(mk(qcurve(0, 66, 160, 50, -8, 10), 10, '#8a5a3c', { prof: 'even', nb: 2 }));
    for (let i = 0; i < 4; i++) { book.push(mk(qcurve(-130, -10 + i * 14, -20, 4 + i * 14, -3, 6), 2.5, INK2, { prof: 'even', nb: 0, a: .5 })); book.push(mk(qcurve(20, 4 + i * 14, 130, -10 + i * 14, -3, 6), 2.5, INK2, { prof: 'even', nb: 0, a: .5 })); }
    book.push(mk(qcurve(60, -60, 170, -110, 0, 6), 12, '#e0b437', { prof: 'even', nb: 2 }));
    // tools: hammer and ruler
    tools.push(mk(qcurve(-140, 40, 60, -60, 0, 8), 18, '#a77a4c', { prof: 'even', nb: 4 }));
    tools.push(mk(qcurve(30, -110, 100, -10, 0, 6), 34, '#6f7a80', { prof: 'even', nb: 4 }));
    tools.push(mk(qcurve(-160, 90, 160, 90, 0, 10), 26, '#e0b437', { prof: 'even', nb: 3 }));
    for (let i = 0; i < 12; i++) tools.push(mk(qcurve(-150 + i * 27, 80, -150 + i * 27, 90 + (i % 2) * 6, 0, 2), 2, INK2, { prof: 'even', nb: 0, a: .6 }));
    // a bowl handed over: two hands and a bowl
    bowl.push(mk(qcurve(-200, 40, -60, 20, 6, 8), 34, C.SKIN, { prof: 'even', nb: 0, a: .9 }));
    bowl.push(mk(qcurve(200, 30, 60, 22, -6, 8), 34, C.SKIN2, { prof: 'even', nb: 0, a: .9 }));
    bowl.push(mk(qcurve(-90, -10, 90, -10, 70, 14), 40, '#5b8ab4', { prof: 'even', nb: 5, a: .9 }));
    bowl.push(mk(qcurve(-86, -22, 86, -22, 0, 10), 10, '#e9e0c8', { prof: 'even', nb: 2 }));
    for (let i = 0; i < 3; i++) bowl.push(mk(qcurve(-30 + i * 30, -50, -20 + i * 30, -110, 10, 6), 4, '#b8b0a0', { prof: 'tip', nb: 0, a: .5 }));
  });
  return { book, tools, bowl };
}
function sceneI(t) {
  ctx.drawImage(PAPER_IMG, 0, 0);
  const tilt = lerp(60, -40, eio(seg(t, T.I, T.J)));
  ctx.save(); ctx.translate(0, tilt);
  const items = [['belajar', SPEC.book, 14, 300], ['bekerja', SPEC.tools, 15, 640], ['menolong orang', SPEC.bowl, 17, 980]];
  items.forEach(([lab, L, wi, y], i) => {
    const t0 = wt('V6', wi) - .5, p = seg(t, t0, t0 + 1.2);
    ctx.save(); ctx.translate(340, y); ctx.scale(1.35, 1.35); drawList(ctx, L, p); ctx.restore();
    leader(690, y - 20, 590, y, seg(t, t0 + .4, t0 + .9), -16);
    hand(lab, 705, y - 30, seg(t, t0 + .5, t0 + 1.3), { size: 56 });
    // gold dab: the intention under every work
    const g = ss(seg(t, wt('V6', 21), wt('V6', 21) + .6)); if (g > 0) { ctx.save(); ctx.globalAlpha = g; wash(ctx, ellipseP(340, y - 150, 20, 18, 16), COL.GOLD2, .9, 2, 3, 70 + i); ctx.restore(); }
  });
  ctx.restore();
  const tq = wt('V6', 21) - .2;
  const pulse = 1 + .08 * Math.sin((t - tq) * 4) * ss(seg(t, tq, tq + .5));
  if (t > tq) { ctx.save(); ctx.translate(540, 1250); ctx.scale(pulse, pulse); wash(ctx, ellipseP(0, 0, 70, 62, 20), COL.GOLD2, .55 * ss(seg(t, tq, tq + .8)), 3, 5, 91); ctx.restore(); }
  hand('Aku buat ini', 540, 1380, seg(t, tq, tq + 1.0), { size: 78, align: 'center' });
  hand('untuk siapa?', 540, 1470, seg(t, tq + .8, tq + 1.8), { size: 78, align: 'center' });
  const tb = wt('V6', 26) - .1;
  mono('BETULKAN NIAT · BUAT KERANA ALLAH', 540, 1580, ss(seg(t, tb, tb + .6)), { size: 26, align: 'center' });
  mist(seg(t, T.J - .9, T.J + .2), 7);
}
// ---------- scene J: dusk ----------
function sceneJ(t) {
  const u = t - T.J;
  const g = ctx.createLinearGradient(0, 0, 0, 1400); g.addColorStop(0, COL.DUSK3); g.addColorStop(.55, COL.DUSK2); g.addColorStop(1, COL.DUSK1);
  ctx.drawImage(PAPER_IMG, 0, 0); ctx.save(); ctx.globalAlpha = .62 * ss(seg(u, 0, 1.2)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1450); ctx.restore();
  const cy = lerp(80, -40, eio(seg(t, T.J, DUR)));
  ctx.save(); ctx.translate(0, cy); ctx.globalAlpha = ss(seg(u, .2, 1.2)); ctx.filter = 'brightness(0.62) saturate(0.8) sepia(0.25)'; ctx.drawImage(SPR.surau, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = 1;
  // windows light up one by one
  const wins = [[300, 1155], [420, 1155], [650, 1155], [770, 1155], [400, 910], [540, 910], [680, 910], [540, 1230]];
  wins.forEach(([x, y], i) => { const a = ss(seg(t, wt('V7', 2) + i * .35, wt('V7', 2) + i * .35 + .5)); if (a > 0) { ctx.save(); ctx.globalAlpha = a; wash(ctx, rectP(x - 26, y - 60, x + 26, y + 60, 2), COL.GOLD2, .95, 2, 2, 200 + i); const gg = ctx.createRadialGradient(x, y, 10, x, y, 140); gg.addColorStop(0, rgba(COL.GOLD2, .35)); gg.addColorStop(1, rgba(COL.GOLD2, 0)); ctx.fillStyle = gg; ctx.fillRect(x - 140, y - 140, 280, 280); ctx.restore(); } });
  // father and son walking toward the surau, from behind
  const wk = seg(t, T.J + .5, DUR - 2.5), x0 = lerp(470, 520, wk), y0 = lerp(1780, 1560, eo(wk)), hh = lerp(330, 240, wk);
  const Hm = { who: 'hamid', back: 1, x: x0 + 80, y: y0, h: hh * 1.05, f: 1, walk: t * 5, armF: { t: [-60, -420], bend: 1 }, armB: { t: [-20, -300], bend: -1 } };
  const A = { who: 'aiman', back: 1, x: x0 - 40, y: y0, h: hh * .85, f: 1, walk: t * 5 + 1.5, armF: { t: [30, -320], bend: 1 }, armB: { t: [-20, -320], bend: -1 } };
  ctx.globalAlpha = ss(seg(u, .4, 1.2)); person(ctx, A); person(ctx, Hm); ctx.globalAlpha = 1;
  ctx.restore();
  // closing words
  serif('Semoga kita dapat mengamalkan', 540, 230, ss(seg(t, wt('V7', 0) - .1, wt('V7', 0) + .6)), { size: 54, col: '#2b2234' });
  serif('sunnah Rasulullah ﷺ', 540, 300, ss(seg(t, wt('V7', 4) - .1, wt('V7', 4) + .6)), { size: 54, col: '#2b2234' });
  const te = wt('V7', 10) - .2, ae = ss(seg(t, te, te + .7));
  serif('CAHAYA SUNNAH', 540, 430, ae, { size: 60, italic: false, w: 600, col: '#2b2234' });
  mono('1 HARI 1 HADIS · IKUTI KAMI', 540, 495, ae, { size: 24, align: 'center', col: '#2b2234' });
}

// ---------- subtitles ----------
const CUES = [];
function buildCues() {
  const V = (id, wi, txt, wEnd) => CUES.push({ t0: wt(id, wi) - .1, t1: wEnd !== undefined ? wt(id, wEnd) - .15 : lend(id) + .3, txt });
  const D = (id, txt, a = 0, b = 1) => CUES.push({ t0: PL[id].t + PL[id].dur * a - .05, t1: PL[id].t + PL[id].dur * b + .25, txt });
  V('V1', 0, 'Dua orang buat kerja yang sama...', 6); V('V1', 6, 'tapi di sisi Allah, nilainya mungkin tak sama.');
  V('V2', 0, 'Pagi Sabtu. Gotong-royong di surau kampung.');
  D('DLG1', 'AIMAN: Assalamualaikum, geng! Tengok, aku tolong bersihkan surau hari ni!');
  V('V3', 0, 'Aiman rajin menyapu... tapi matanya lebih kerap pada skrin.');
  V('V4', 0, 'Di belakang surau, ayahnya membersihkan tempat wuduk.', 7); V('V4', 7, 'Seorang diri. Tiada siapa melihat.');
  D('DLG2', 'AIMAN: Ayah, kenapa tak rakam video?', 0, .45); D('DLG2', 'Orang tak tahu pun ayah yang cuci.', .45, 1);
  D('DLG3', 'AYAH: Allah tahu, Aiman. Itu pun dah cukup.');
  V('V5', 0, 'Rasulullah SAW bersabda:', 6);
  V('V5', 48, 'Riwayat al-Bukhari, hadis pertama.'); CUES[CUES.length - 1].noBurn = 1;   // the reference card shows it
  V('V6', 0, 'Niat ialah tujuan di dalam hati.', 6); V('V6', 6, 'Kerja yang sama, ganjarannya berbeza mengikut niat.', 13);
  V('V6', 13, 'Sebelum belajar, bekerja, atau menolong orang, tanya diri:', 21); V('V6', 21, 'Aku buat ini untuk siapa?', 26); V('V6', 26, 'Betulkan niat. Buat kerana Allah.');
  V('V7', 0, 'Semoga kita dapat mengamalkan sunnah Rasulullah SAW.', 10); V('V7', 10, 'Ikuti kami untuk hadis seterusnya.');
  CUES.slice(-2).forEach(c => c.noBurn = 1);   // the end card already shows these words
  CUES.forEach(c => { c.t1 = Math.max(c.t1, c.t0 + 1.8); });
  for (let i = 0; i + 1 < CUES.length; i++) CUES[i].t1 = Math.min(CUES[i].t1, CUES[i + 1].t0 - .02);
  window.CUES = CUES;
}
function drawSubs(t) {
  const font = 'italic 500 44px "Cormorant Garamond"';
  for (const c of CUES) {
    if (c.noBurn || t < c.t0 || t > c.t1) continue;
    const a = ss(seg(t, c.t0, c.t0 + .2)) * (1 - ss(seg(t, c.t1 - .2, c.t1)));
    const lines = wrap(c.txt, font, 920), y0 = 1745 - (lines.length - 1) * 28;
    const dark = t > T.J;
    lines.forEach((l, i) => serif(l, 540, y0 + i * 56, a, { size: 44, col: INK, a: .82 }));
  }
}

// ---------- events for the mix ----------
function buildEvents() {
  const e = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });
  for (let i = 0; i < 6; i++) e(.3 + i * .45, 'brush'); for (let i = 0; i < 6; i++) e(1.6 + i * .45, 'brush');
  e(2.2, 'pencil'); e(3.3, 'pencil'); e(wt('V1', 10) - .2, 'pencil', { dur: 1 });
  e(T.B - .9, 'mist');
  for (let i = 0; i < 8; i++) e(T.B + i * .38, 'brush');
  e(T.B + 1.2, 'pencil');
  e(T.C, 'wipe');
  for (let i = 0; i < 10; i++) e(PL.DLG1.t + .6 + i * .55, 'ding', { g: .25 });
  e(wt('V3', 8) - .3, 'pencil'); e(wt('V4', 7) - .2, 'pencil', { dur: 1 });
  e(T.F + .4, 'drop', { g: 1 });
  e(T.G - .1, 'page'); e(T.G + .9, 'drop', { g: .8 }); e(T.G + 1.4, 'brush');
  e(wt('V5', 6) - .6, 'pencil', { dur: 5.5, g: .4 });
  e(wt('V5', 48) - .2, 'brush');
  e(T.H - .1, 'wipe'); e(wt('V6', 0) - .1, 'pencil', { dur: 1.4 });
  e(T.I - .1, 'mist');
  for (const wi of [14, 15, 17]) { e(wt('V6', wi) - .5, 'brush'); e(wt('V6', wi) - .1, 'pencil'); }
  e(wt('V6', 21) - .2, 'pencil', { dur: 1.8 });
  e(T.J - .9, 'mist');
  for (let i = 0; i < 8; i++) e(wt('V7', 2) + i * .35, 'lamp');
  // continuous beds and activities: [t0, t1]
  EV.push({ t: 0, type: 'bed', name: 'room', t1: T.B });
  EV.push({ t: T.B - .5, type: 'bed', name: 'morning', t1: T.F });
  EV.push({ t: T.F, type: 'bed', name: 'hush', t1: T.G + .5 });
  EV.push({ t: T.G, type: 'bed', name: 'room', t1: T.H + .3 });
  EV.push({ t: T.H - 1.5, type: 'bed', name: 'morning', t1: T.J });
  EV.push({ t: T.J - .5, type: 'bed', name: 'dusk', t1: DUR });
  EV.push({ t: 0, type: 'scrub', t1: T.B, g: .35 });
  EV.push({ t: T.D + 2, type: 'scrub', t1: PL.DLG2.t + 2.2, g: .7 });
  EV.push({ t: T.H + 1, type: 'scrub', t1: T.I, g: .8 });
  EV.push({ t: T.C, type: 'sweep', t1: T.D + 1, g: .5 });
  EV.push({ t: T.D + 1.5, type: 'drip', t1: T.G, g: .5 });
  EV.sort((a, b) => a.t - b.t);
}

// ---------- the frame ----------
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  ctx.drawImage(PAPER_IMG, 0, 0);
  if (t < T.B) sceneA(t);
  else if (t < T.C) sceneB(t);
  else if (t < T.G) {
    sceneW2(t);
    if (t < T.C + 1.2) { ctx.save(); ctx.globalCompositeOperation = 'source-over'; const p = seg(t, T.C, T.C + 1.2); ctx.globalAlpha = 1; // brush-edge wipe from B
      ctx.save(); const ex = -120 + p * (W + 240); ctx.beginPath(); ctx.moveTo(W, 0); for (let y = 0; y <= H; y += 30) ctx.lineTo(ex + Math.sin(y * .009) * 70, y); ctx.lineTo(W, H); ctx.closePath(); ctx.clip(); ctx.drawImage(PAPER_IMG, 0, 0); sceneB(t); ctx.restore(); ctx.restore(); }
    if (t > T.G - .1) pageTurn(seg(t, T.G - .1, T.G + .8), () => sceneG(t));
  }
  else if (t < T.H) { sceneG(t); }
  else if (t < T.I) { sceneH(t); if (t < T.H + 1.0) { ctx.save(); const p = seg(t, T.H, T.H + 1.0), ex = -120 + p * (W + 240); ctx.beginPath(); ctx.moveTo(W, 0); for (let y = 0; y <= H; y += 30) ctx.lineTo(ex + Math.sin(y * .01 + 2) * 70, y); ctx.lineTo(W, H); ctx.closePath(); ctx.clip(); sceneG(t); ctx.restore(); } if (t > T.I - .9) mist(seg(t, T.I - .9, T.I + .1), 6); }
  else if (t < T.J) sceneI(t);
  else sceneJ(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  drawSubs(t);
}
window.render = render;

// ---------- model sheet (?sheet=1) ----------
function sheet() {
  ctx.drawImage(PAPER_IMG, 0, 0);
  serif('Aiman · Encik Hamid', 540, 90, 1, { size: 56 });
  const A = { who: 'aiman', x: 280, y: 760, h: 600, f: 1, look: { turn: .8 }, face: { smile: .5, brow: .2 }, armF: { t: [150, -520], bend: 1 }, prop: 'phone', glow: .9, armB: { t: [-40, -330], bend: -1 }, propB: 'broom' };
  person(ctx, A);
  const B = { who: 'hamid', x: 820, y: 760, h: 600, f: -1, look: { turn: .8 }, face: { smile: .5 }, armF: { t: [60, -320], bend: 1 }, armB: { t: [-30, -320], bend: -1 } };
  person(ctx, B);
  const E = [[{ smile: .9, brow: .6, mouth: .6 }, 'teruja'], [{ smile: -.05, brow: -.5 }, 'termenung'], [{ smile: .3, mouth: .5, brow: -.4 }, 'hairan'], [{ smile: .6, blink: 1 }, 'senyum']];
  E.forEach(([f, lab], i) => { const P = { who: 'aiman', x: 110 + i * 260, y: 1900, h: 900, f: 1, look: { turn: .8 }, face: f }; ctx.save(); ctx.beginPath(); ctx.rect(20 + i * 260, 880, 250, 330); ctx.clip(); person(ctx, P); ctx.restore(); hand(lab, 140 + i * 260, 1240, 1, { size: 40, align: 'center' }); });
  const K = hamidScrub(1.0, 360, -1, 0, 0); K.y = 1820; K.h = 520; person(ctx, K);
  const K2 = hamidScrub(1.0, 860, -1, 1, 1); K2.y = 1820; K2.h = 520; person(ctx, K2);
}

(async () => {
  PAPER_IMG = new Image(); PAPER_IMG.src = 'paper.jpg'; await PAPER_IMG.decode();
  await Promise.all(['italic 500 44px "Cormorant Garamond"', '600 60px "Cormorant Garamond"', '600 44px Caveat', '400 24px "IBM Plex Mono"', '400 40px Amiri', '700 50px Amiri'].map(f => document.fonts.load(f, 'abc ﷺ عمر')));
  SURAU = buildSurau();
  { const c = document.createElement('canvas'); c.width = W; c.height = H; drawItems(c.getContext('2d'), SURAU, 1); SPR.surau = c; }
  SPR.w2 = buildWorld2(0);
  { const c = document.createElement('canvas'); c.width = WX1 - WX0; c.height = H; const g = c.getContext('2d'); g.filter = 'sepia(0.22) saturate(1.1) brightness(1.03)'; g.drawImage(SPR.w2, 0, 0); SPR.w2warm = c; }
  FRAME_G = withSeed(61, () => { const L = []; const pts = [[80, 255], [1000, 255], [1000, 1000], [80, 1000]]; for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i + 1) % 4]; L.push(mk(qcurve(a[0], a[1], b[0], b[1], rnd(-6, 6), 20), 6, COL.GOLD, { prof: 'even', nb: 3, a: .85 })); } return L; });
  SPEC = buildSpecimens();
  buildCues(); buildEvents();
  if (Q.get('sheet')) { window.render = () => sheet(); }
  window.READY = true;
})();
