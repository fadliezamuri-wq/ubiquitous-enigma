// ---------- "Penghuni Gua" — Ashabul Kahfi, Paper-cut Lightbox ----------
const TMG = window.TM, DUR = TMG.DUR; window.DUR = DUR;
const Q = new URLSearchParams(location.search);
const nrm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const PT = p => TMG.P[p].t0, PE = p => TMG.P[p].t1;
function WT(p, key, n = 0, end = false) {   // time of the n-th word in paragraph p that starts with key
  const P = TMG.P[p], k0 = nrm(key); let k = 0;
  for (let i = 0; i < P.words.length; i++) if (nrm(P.words[i]).startsWith(k0)) { if (k++ === n) return P.w[i][end ? 1 : 0]; }
  console.warn('WT miss', p, key); return P.t0;
}
const EV = []; window.EV = EV;

// ---------- motifs (stage px; drawn in the sheet colour) ----------
function ridge(g, w, h, pts, base = h) {   // a range of peaks: pts = [[x, height], …] across w
  g.beginPath(); g.moveTo(0, base);
  pts.forEach(([x, y], i) => { const px = i ? pts[i - 1][0] : 0, mx = (px + x) / 2; g.quadraticCurveTo(mx, h - y + rnd(-6, 6), x, h - y); });
  g.lineTo(w, h - (pts.length ? pts[pts.length - 1][1] : 0)); g.lineTo(w, base); g.closePath(); g.fill();
}
function randRidge(w, h, n, lo, hi, seed) { return withSeed(seed, () => { const a = []; for (let i = 0; i <= n; i++) a.push([w * i / n, rnd(lo, hi)]); return a; }); }
function palm(g, x, y, hgt, lean = .1) {
  g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * hgt * .6, y - hgt * .5, x + lean * hgt, y - hgt); g.stroke();
  const tx = x + lean * hgt, ty = y - hgt;
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .45, l = rnd(70, 95);
    g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * l * .6, ty + Math.sin(a) * l * .6 - 18, tx + Math.cos(a) * l, ty + Math.sin(a) * l + 22);
    g.quadraticCurveTo(tx + Math.cos(a) * l * .5, ty + Math.sin(a) * l * .5 - 6, tx, ty + 4); g.fill(); }
}
// a row of flat-roofed houses with windows; returns window rects (for the glow map)
function houses(g, w, h, seed, o = {}) {
  const wins = [];
  withSeed(seed, () => {
    let x = rnd(0, 40);
    while (x < w) {
      const bw = rnd(o.minW || 90, o.maxW || 170), bh = rnd(o.minH || 90, o.maxH || 190);
      g.fillRect(x, h - bh, bw, bh + 2);
      if (R() < (o.dome ?? .12)) { g.beginPath(); g.arc(x + bw / 2, h - bh, bw * .32, Math.PI, 0); g.fill(); }
      if (R() < .4) g.fillRect(x + bw * .1, h - bh - 8, bw * .8, 8);
      const nw = Math.floor(bw / 48);
      for (let i = 0; i < nw; i++) if (R() < (o.winP ?? .6)) { const wx = x + 16 + i * (bw - 24) / nw, wy = h - bh + rnd(24, Math.max(30, bh - 60));
        wins.push([wx, wy, 16, 22]); }
      if (R() < .35) wins.push([x + bw / 2 - 12, h - 44, 24, 44, 1]);   // a door
      x += bw + rnd(-10, 14);
    }
  });
  return wins;
}
function archWin(g, x, y, w, h) { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); g.fill(); }
function winHoles(g, wins) { cut(g, c => wins.forEach(([x, y, w, h, door]) => door ? archWin(c, x, y, w, h) : archWin(c, x, y, w, h))); }
function winGlow(g, wins, sel) { wins.forEach((r, i) => { if (!sel || sel(i)) { const [x, y, w, h] = r; archWin(g, x, y, w, h); } }); }
function stars(seed, n, d, k, o = {}) {
  layerT(d); ctx.globalCompositeOperation = 'lighter';
  withSeed(seed, () => { for (let i = 0; i < n; i++) { const x = rnd(-1300, 1300), y = rnd(-700, o.ymax ?? 200), r = rnd(.6, 2.2), tw = .6 + .4 * Math.sin(T_NOW * rnd(.5, 2) + rnd(0, 6));
    ctx.fillStyle = `rgba(255,236,200,${k * tw * rnd(.3, 1)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } });
  ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function lightAt(x, y, r, col, k) { LIGHT = { x, y, r, col, k }; }
// stage → screen for a depth (to aim the light at a stage point)
function scr(x, y, d) { const pf = 1 - .82 * d, z = 1 + (CAM.z - 1) * (1 - .7 * d); return [W / 2 + (x - CAM.x * pf) * z, H / 2 + (y - CAM.y * pf) * z]; }

