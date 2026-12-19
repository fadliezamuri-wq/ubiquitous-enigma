// ---------- Paper-cut lightbox engine (Canvas2D) ----------
// Every element is a flat sheet of cut card: one flat colour, pulp grain, a warm rim on its top edge, a dark band on its
// bottom edge, a soft shadow cast down onto the layers behind, and backlight glowing through it (Gaussian falloff
// around the shot's light point × the sheet's translucency). Windows and text are holes that burn with emissive light.
const W = 1920, H = 1080;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => x * x * (3 - 2 * x);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eo = x => 1 - Math.pow(1 - x, 3);
const ei = x => x * x * x;
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }
let R = rng(1);
function withSeed(seed, fn) { const o = R; R = rng(seed); const v = fn(); R = o; return v; }
const rnd = (a = 0, b = 1) => a + (b - a) * R();
function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgba(c, a = 1) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }
function mixc(a, b, t) { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); }
function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }

// ---------- textures ----------
function valueNoise(n, cells, seed) {
  const c = mk(n, n), g = c.getContext('2d'), img = g.createImageData(n, n);
  const r = rng(seed), grid = []; for (let i = 0; i < cells * cells; i++) grid.push(r());
  const at = (x, y) => grid[((y % cells + cells) % cells) * cells + ((x % cells + cells) % cells)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const fx = x / n * cells, fy = y / n * cells, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = ss(fx - x0), ty = ss(fy - y0);
    const v = lerp(lerp(at(x0, y0), at(x0 + 1, y0), tx), lerp(at(x0, y0 + 1), at(x0 + 1, y0 + 1), tx), ty);
    const k = (y * n + x) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = v * 255; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}
let GRAIN, PULP, VIG;
function buildTextures() {
  // grain: fibres and specks, mid-grey around 128 so 'overlay' keeps the colour
  GRAIN = mk(512, 512); const g = GRAIN.getContext('2d');
  g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, 512, 512);
  withSeed(7, () => {
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${R() < .5 ? '255,255,255' : '0,0,0'},${rnd(.03, .09)})`; g.fillRect(rnd(0, 512), rnd(0, 512), rnd(1, 2.5), rnd(1, 2.5)); }
    for (let i = 0; i < 420; i++) { const x = rnd(0, 512), y = rnd(0, 512), a = rnd(0, 6.28), l = rnd(8, 30);
      g.strokeStyle = `rgba(${R() < .5 ? '255,250,240' : '30,20,10'},${rnd(.04, .1)})`; g.lineWidth = rnd(.6, 1.3);
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + rnd(-4, 4), y + Math.sin(a) * l * .5 + rnd(-4, 4), x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  });
  // pulp: cloudy mottling seen when the light shines through
  const a = valueNoise(512, 5, 3), b = valueNoise(512, 13, 5);
  const big = mk(1536, 1536), bg = big.getContext('2d');   // tile 3×3, blur, keep the centre: a seamless tile
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { bg.globalAlpha = 1; bg.globalCompositeOperation = 'source-over'; bg.drawImage(a, i * 512, j * 512); bg.globalAlpha = .45; bg.globalCompositeOperation = 'multiply'; bg.drawImage(b, i * 512, j * 512); }
  PULP = mk(512, 512); const p = PULP.getContext('2d'); p.filter = 'blur(6px) contrast(.6) brightness(1.25)'; p.drawImage(big, -512, -512); p.filter = 'none';
  VIG = mk(W, H); const v = VIG.getContext('2d'); const gr = v.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.05);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(8,4,2,.62)'); v.fillStyle = gr; v.fillRect(0, 0, W, H);
}

// ---------- a sheet ----------
// draw(g, w, h) paints in the sheet colour (fillStyle is preset). cut(g, fn) punches holes. glowDraw(g, w, h) paints
// emissive areas in white (window panes, letters). Returns a sheet with its shadow and (lazily) a soft version for DoF.
function cut(g, fn) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.strokeStyle = '#000'; fn(g); g.restore(); }
function sheet(w, h, col, draw, o = {}) {
  const pad = 2, c = mk(w + pad * 2, h + pad * 2), g = c.getContext('2d');
  g.translate(pad, pad); g.fillStyle = col; g.strokeStyle = col; draw(g, w, h); g.setTransform(1, 0, 0, 1, 0, 0);
  finish(c, o);
  const S = { c, w, h, pad, col, trans: o.trans ?? .35, shadowA: o.shadowA ?? .55, blurPx: o.shadowBlur ?? 12 };
  if (o.shadow !== false) S.sh = shadowOf(c, S.blurPx);
  if (o.glowDraw) {
    const gc = mk(c.width, c.height), gg = gc.getContext('2d'); gg.translate(pad, pad); gg.fillStyle = '#fff'; gg.strokeStyle = '#fff'; o.glowDraw(gg, w, h);
    S.glow = gc; S.glowB = blurred(gc, o.bloom ?? 14, 2);
  }
  return S;
}
function finish(c, o) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  if (o.grain !== false) { const m = mk(w, h); m.getContext('2d').drawImage(c, 0, 0);   // keep the sheet's own alpha: 'overlay' would paint grey into the holes
    g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = o.grainA ?? .55; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, w, h); g.restore();
    g.save(); g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0); g.restore(); }
  const band = (dy, col, a) => {   // the sheet minus itself shifted: an edge band on one side
    const t = mk(w, h), x = t.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'destination-out'; x.drawImage(c, 0, dy);
    g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.drawImage(t, 0, 0); g.restore();
  };
  if (o.rim !== 0) band(o.rimPx ?? 3, o.rimCol || '#ffe2b0', o.rim ?? .5);
  if (o.shade !== 0) band(-(o.shadePx ?? 4), '#000000', o.shade ?? .45);
}
function shadowOf(c, b) {
  const p = Math.ceil(b * 2), s = mk(c.width + p * 2, c.height + p * 2), g = s.getContext('2d');
  const m = mk(c.width, c.height), x = m.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#0a0604'; x.fillRect(0, 0, m.width, m.height);
  g.filter = `blur(${b}px)`; g.drawImage(m, p, p); return { c: s, p };
}
function blurred(c, b, down = 1) {   // a blurred copy (bloom, DoF), optionally at lower resolution
  const p = Math.ceil(b * 2), s = mk((c.width + p * 2) / down, (c.height + p * 2) / down), g = s.getContext('2d');
  g.filter = `blur(${b / down}px)`; g.drawImage(c, p / down, p / down, c.width / down, c.height / down); return { c: s, p, down };
}
function soft(S, b = 3) { if (!S.soft || S.softB !== b) { S.soft = blurred(S.c, b, 1); S.softB = b; } return S.soft; }

// ---------- camera and light ----------
// Stage coordinates: px on the front plane, origin at the centre of the screen. A layer's depth d (0 front … 1 far)
// sets how much it follows the camera (parallax) and the zoom.
const CAM = { x: 0, y: 0, z: 1, rot: 0 };
let LIGHT = { x: W / 2, y: H * .4, r: 700, col: '#ffcf8a', k: 1 };
let SHADOW = { dx: 0, dy: 14 };   // top spot: shadows fall down onto the layers behind
let FOCUS = null;                  // depth in focus; null = everything sharp
let HAND = 0;                      // hand-held micro drift, in px
function layerT(d) {
  const pf = 1 - .82 * d, z = 1 + (CAM.z - 1) * (1 - .7 * d), hx = HAND * Math.sin(T_NOW * .7 + d * 3), hy = HAND * Math.sin(T_NOW * .53 + 1 + d * 2);
  ctx.setTransform(z, 0, 0, z, W / 2 - (CAM.x * pf) * z + hx, H / 2 - (CAM.y * pf) * z + hy);
  if (CAM.rot) { ctx.translate(CAM.x * pf, CAM.y * pf); ctx.rotate(CAM.rot * (1 - d * .5)); ctx.translate(-CAM.x * pf, -CAM.y * pf); }
  return z;
}
let T_NOW = 0;
const TMP = mk(W, H), tx = TMP.getContext('2d');
// put a sheet at stage position (x, y) = its centre, depth d. o: { rot, s, a, lit, glow, sh }
function put(S, x, y, d, o = {}) {
  const z = layerT(d);
  const sc = o.s ?? 1, rot = o.rot ?? 0, a = o.a ?? 1; if (a <= 0) return;
  const ox = -(S.w / 2 + S.pad) - (o.ax ?? 0), oy = -(S.h / 2 + S.pad) - (o.ay ?? 0);
  const M = ctx.getTransform();
  const place = (g, extra = 0, dx = 0, dy = 0) => { g.setTransform(M); g.translate(x + dx / z, y + dy / z); if (rot) g.rotate(rot); if (sc !== 1) g.scale(sc, sc); g.translate((o.ax ?? 0), (o.ay ?? 0)); };
  // 1. shadow on whatever is behind
  if (S.sh && o.sh !== 0) {
    const k = o.sh ?? 1; ctx.save(); place(ctx, 0, SHADOW.dx * k, SHADOW.dy * k); ctx.globalAlpha = S.shadowA * a * clamp(k, 0, 1.2);
    ctx.drawImage(S.sh.c, ox - S.sh.p, oy - S.sh.p); ctx.restore();
  }
  // 2. the sheet, lit from behind: drawn on a scratch canvas, then the light falloff × translucency source-atop
  const blur = FOCUS !== null && o.sharp !== true ? Math.abs(d - FOCUS) : 0;
  const img = blur > .25 ? soft(S, Math.min(6, 1.5 + blur * 6)) : null;
  tx.setTransform(1, 0, 0, 1, 0, 0); tx.clearRect(0, 0, W, H); tx.globalAlpha = 1; tx.globalCompositeOperation = 'source-over';
  place(tx); if (img) tx.drawImage(img.c, ox - img.p, oy - img.p); else tx.drawImage(S.c, ox, oy);
  const lit = (o.lit ?? 1) * S.trans * LIGHT.k;
  if (lit > .01) {
    tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalCompositeOperation = 'source-atop';
    const gr = tx.createRadialGradient(LIGHT.x, LIGHT.y, 0, LIGHT.x, LIGHT.y, LIGHT.r);
    gr.addColorStop(0, rgba(LIGHT.col, clamp(lit * .55))); gr.addColorStop(.45, rgba(LIGHT.col, clamp(lit * .22))); gr.addColorStop(1, rgba(LIGHT.col, 0));
    tx.fillStyle = gr; tx.fillRect(0, 0, W, H);
    tx.globalAlpha = clamp(lit * .3); tx.globalCompositeOperation = 'multiply'; tx.fillStyle = PULP_PAT; tx.fillRect(0, 0, W, H);
    tx.globalAlpha = 1; tx.globalCompositeOperation = 'destination-in'; place(tx); if (img) tx.drawImage(img.c, ox - img.p, oy - img.p); else tx.drawImage(S.c, ox, oy);
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.drawImage(TMP, 0, 0); ctx.restore();
  // 3. emissive holes
  if (S.glow && (o.glow ?? 0) > 0) {
    const gk = o.glow * a; ctx.save(); place(ctx); ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(gk); ctx.drawImage(S.glow, ox, oy);
    ctx.globalAlpha = clamp(gk * .9); const b = S.glowB; ctx.drawImage(b.c, ox - b.p, oy - b.p, b.c.width * b.down, b.c.height * b.down);
    ctx.restore();
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
let PULP_PAT;
// a sky / back panel: gradient + optional glow, no paper finish beyond grain; fills the screen whatever the camera does
function sky(stops, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const gr = ctx.createLinearGradient(0, 0, 0, H); stops.forEach(([p, c]) => gr.addColorStop(p, c)); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  // the backlight itself, seen through the far paper
  const k = (o.glow ?? .8) * LIGHT.k; if (k > 0) {
    const g2 = ctx.createRadialGradient(LIGHT.x, LIGHT.y, 0, LIGHT.x, LIGHT.y, LIGHT.r * 1.3);
    g2.addColorStop(0, rgba(LIGHT.col, clamp(k * .5))); g2.addColorStop(.5, rgba(LIGHT.col, clamp(k * .12))); g2.addColorStop(1, rgba(LIGHT.col, 0));
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  }
  ctx.globalAlpha = .18; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = PULP_PAT; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
// glowing disc (sun, moon, lamp) with bloom; stage coordinates
const MOON = mk(8, 8);
function disc(x, y, d, r, col, k = 1, o = {}) {
  const z = layerT(d); if (k <= 0) return;
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, r * .2, x, y, r * (o.halo ?? 5));
  g.addColorStop(0, rgba(col, .55 * k)); g.addColorStop(.25, rgba(col, .16 * k)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * (o.halo ?? 5), 0, 7); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  if (o.phase !== undefined) {   // crescent: the lit disc minus an offset disc, cut on a scratch canvas so nothing behind is erased
    const n = Math.ceil(r * 2 + 8); MOON.width = n; MOON.height = n; const m = MOON.getContext('2d');
    m.fillStyle = rgba(o.core || mixc(col, '#ffffff', .55), clamp(k)); m.beginPath(); m.arc(n / 2, n / 2, r, 0, 7); m.fill();
    m.globalCompositeOperation = 'destination-out'; m.beginPath(); m.arc(n / 2 + r * o.phase, n / 2 - r * .1, r * 1.02, 0, 7); m.fill();
    ctx.drawImage(MOON, x - n / 2, y - n / 2);
  } else { ctx.fillStyle = rgba(o.core || mixc(col, '#ffffff', .55), clamp(k)); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function post(o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // bloom: a small blurred copy added back
  const b = o.bloom ?? .22; if (b > 0) { BL.clearRect(0, 0, BLC.width, BLC.height); BL.filter = 'blur(10px) brightness(1.1)'; BL.drawImage(cv, 0, 0, BLC.width, BLC.height); BL.filter = 'none';
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = b; ctx.drawImage(BLC, 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  ctx.globalAlpha = o.vig ?? 1; ctx.drawImage(VIG, 0, 0); ctx.globalAlpha = 1;
  if (o.fade) { ctx.fillStyle = `rgba(0,0,0,${clamp(o.fade)})`; ctx.fillRect(0, 0, W, H); }
}
const BLC = mk(W / 4, H / 4), BL = BLC.getContext('2d');

// ---------- text cut into paper ----------
// A dark strip with letters cut out; the letters burn with light. Reveal grows from the anchor edge.
function strip(txt, o = {}) {
  const font = o.font || `600 ${o.size || 64}px "Cormorant Garamond"`, padX = o.padX ?? 46, padY = o.padY ?? 26;
  const m = ctx; m.save(); m.font = font; const lines = String(txt).split('\n'); const tw = Math.max(...lines.map(l => m.measureText(l).width)); m.restore();
  const lh = o.lh || (o.size || 64) * 1.22, w = tw + padX * 2, h = lh * lines.length + padY * 2 - (lh - (o.size || 64));
  const letters = (g) => { g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = o.rtl ? 'rtl' : 'ltr';
    lines.forEach((l, i) => g.fillText(l, w / 2, padY + (o.size || 64) * .55 + i * lh)); };
  const S = sheet(w, h, o.col || '#20150e', (g) => {
    if (o.shape === 'scroll') { g.beginPath(); g.moveTo(14, 0); g.lineTo(w - 14, 0); g.quadraticCurveTo(w, h / 2, w - 14, h); g.lineTo(14, h); g.quadraticCurveTo(0, h / 2, 14, 0); g.fill(); }
    else g.fillRect(0, 0, w, h);
    if (o.border !== false) { g.save(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 2.2; g.strokeRect(10, 10, w - 20, h - 20); g.restore(); }
    cut(g, letters);
  }, { glowDraw: (g) => { letters(g); if (o.border !== false) { g.lineWidth = 2.2; g.strokeRect(10, 10, w - 20, h - 20); } }, bloom: 10, trans: .15, shadowBlur: 10, rim: .4 });
  S.rtl = !!o.rtl; return S;
}
// draw a strip with a reveal 0..1 (grows from its anchor edge) and a light level
function putStrip(S, x, y, d, p, o = {}) {
  if (p <= 0) return;
  const q = eo(clamp(p)); const z = layerT(d);
  ctx.save(); ctx.beginPath();
  const w = (S.w + 10) * q, x0 = S.rtl ? x + S.w / 2 + 5 - w : x - S.w / 2 - 5;
  ctx.rect(x0, y - S.h / 2 - 40, w, S.h + 80); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clip();
  put(S, x, y, d, { glow: o.glow ?? 1, a: o.a ?? 1, lit: o.lit ?? .4, sh: o.sh ?? 1, sharp: true });
  ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// ---------- subtitles ----------
function subtitles(t, hide) {
  const C = window.TM.CUES; let c = null;
  for (const q of C) if (t >= q.t0 && t <= q.t1) { c = q; break; }
  if (!c || (hide && hide(c))) return;
  const a = Math.min(seg(t, c.t0 - .05, c.t0 + .2), 1 - seg(t, c.t1 - .2, c.t1));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = '500 42px "Cormorant Garamond"'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const tw = ctx.measureText(c.text).width;
  const gr = ctx.createLinearGradient(0, H - 150, 0, H); gr.addColorStop(0, 'rgba(6,4,3,0)'); gr.addColorStop(.55, `rgba(6,4,3,${.5 * a})`); gr.addColorStop(1, `rgba(6,4,3,${.6 * a})`);
  ctx.fillStyle = gr; ctx.fillRect(W / 2 - tw / 2 - 160, H - 150, tw + 320, 150);
  ctx.shadowColor = `rgba(0,0,0,${.85 * a})`; ctx.shadowBlur = 10; ctx.shadowOffsetY = 2;
  ctx.fillStyle = `rgba(250,238,215,${a})`; ctx.fillText(c.text, W / 2, H - 64);
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
}
