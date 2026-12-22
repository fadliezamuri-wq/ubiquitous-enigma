import { sh, el, ln, limb, flat, flatE, g, INK, PI, TAU, cl, mix, h } from './toon.js';
// Watak: kepala berpusat (0,0) ±110 lebar; bahu y≈125.
export const CH = {
  mail: { skin: '#d79a68', dk: '#b97a4c', top: '#3d9a6d', topD: '#2c7853', eye: 1 },
  ustaz: { skin: '#e2ab7c', dk: '#c58a5c', top: '#3d5aa8', topD: '#2c4383', eye: .9 },
  aiman: { skin: '#c98d5e', dk: '#a96f44', top: '#f0862f', topD: '#c9661b', eye: 1.12 },
  kiah: { skin: '#e8b48a', dk: '#cc9468', top: '#2fa7a0', topD: '#1f817b', eye: 1.05 },
  j1: { skin: '#c48757', dk: '#a56c40', top: '#8d6bb0', topD: '#6d4f8e', eye: .85 },
  j2: { skin: '#e3ad80', dk: '#c68d60', top: '#e2b23a', topD: '#b98c20', eye: .9 },
};
const star = (x, y, r, c, rot = 0) => sh(Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * PI / 5 - PI / 2 + rot) * (i % 2 ? r * .45 : r), y + Math.sin(i * PI / 5 - PI / 2 + rot) * (i % 2 ? r * .45 : r)]), c, { sm: false, lw: 5 });
export { star };
export function head(id, f = {}) { const s = CH[id], T = (f.turn || 0) * 26, look = f.look || [0, 0], o = f.open || 0, old = id === 'mail';
  if (id === 'kiah') sh([[-128, -40], [-60, -138], [60, -138], [128, -40], [138, 90], [180, 210], [0, 250], [-180, 210], [-138, 90]], '#ef7fa4', { in: () => flat([[60, -160], [200, -60], [210, 300], [90, 300], [120, 100], [100, -40]], '#d4608a') });
  if (id !== 'kiah') for (const k of [-1, 1]) el(k * 106 - T * .5, 10, 24, 32, s.skin, { in: () => flatE(k * 108 - T * .5, 14, 11, 18, s.dk) });
  if (id === 'aiman') for (let i = 0; i < 9; i++) el(-112 + i * 28, -66 - 52 * Math.sin((i + .5) / 9 * PI), 40, 40, '#2b1c24');
  const F = old ? [[-104, -60], [-60, -112], [60, -112], [104, -60], [110, 30], [98, 92], [46, 126], [-46, 126], [-98, 92], [-110, 30]] : id === 'ustaz' ? [[-98, -60], [-58, -112], [58, -112], [98, -60], [102, 20], [82, 84], [34, 124], [-34, 124], [-82, 84], [-102, 20]] : [[-98, -50], [-60, -106], [60, -106], [98, -50], [104, 28], [80, 88], [30, 114], [-30, 114], [-80, 88], [-104, 28]];
  sh(F, s.skin, { in: () => { flat([[70 - T, -130], [140, -130], [140, 150], [20, 150], [74 - T, 84], [86 - T, 10]], s.dk); if (id === 'ustaz') { flat([[-110, 30], [-84, 42], [-48, 78], [48, 78], [84, 42], [112, 30], [100, 150], [-100, 150]], '#2b1c24'); } if (id === 'aiman' || id === 'kiah' || id === 'j2') for (const k of [-1, 1]) flatE(k * 64 + T, 44, 20, 12, 'rgba(235,90,80,.35)'); if (old) for (const k of [-1, 1]) flat([[k * 116, -60], [k * 86, -60], [k * 88, 14], [k * 116, 30]], '#c9c5cc', false); } });
  // mulut
  const my = old ? 74 : id === 'ustaz' ? 68 : 62, w = (f.mw || 1) * (old ? 40 : 34), c = f.curl || 0, x = T;
  if (o > .07) sh([[x - w, my - c * 14], [x, my - 4 + c * 3], [x + w, my - c * 14], [x + w * .72, my + o * 34], [x, my + o * 50 + 5], [x - w * .72, my + o * 34]], '#5d1826', { lw: 7, in: () => { flatE(x, my + o * 50 + 8, w * .62, 18 * o + 6, '#e8727b'); if (o > .3) flat([[x - w, my - 24], [x + w, my - 24], [x + w, my + 6 - c * 6], [x - w, my + 6 - c * 6]], '#fff', false); } });
  else ln([[x - w * .85, my - c * 13], [x - w * .3, my + c * 7], [x + w * .3, my + c * 7], [x + w * .85, my - c * 13]], 8);
  if (f.tongue) { const q = f.tongue; sh([[x + 6, my + 2], [x + 46, my - 2], [x + 52 + q * 10, my + 26], [x + 34 + q * 16, my + 44], [x + 10, my + 28]], '#e8727b', { lw: 7 }); ln([[x + 28, my + 8], [x + 34 + q * 8, my + 28]], 5, '#b84a58'); }
  // mata
  for (const k of [-1, 1]) { const ex = k * 40 + T * 1.1, ey = -14, rx = 31 * s.eye, ry = 35 * s.eye, lid = cl(f.lid || 0);
    if (lid > .93) { ln([[ex - rx, ey + (f.happy ? 8 : 0)], [ex, ey + (f.happy ? -12 : 12)], [ex + rx, ey + (f.happy ? 8 : 0)]], 8); continue; }
    if (f.star) { el(ex, ey, rx * 1.12, ry * 1.12, '#fff'); star(ex + look[0] * 6, ey + look[1] * 6, 25 * s.eye * f.star, '#ffcf33', Math.sin(f.star * 20) * .1); continue; }
    el(ex, ey, rx, ry, '#fff', { in: () => { flatE(ex + look[0] * 16, ey + look[1] * 17, 9 * (f.pup || 1), 10 * (f.pup || 1), INK); if (lid > 0) { flat([[ex - 50, ey - 60], [ex + 50, ey - 60], [ex + 50, ey - ry + lid * 2 * ry + (f.sad ? k * 7 : 0)], [ex - 50, ey - ry + lid * 2 * ry - (f.sad ? k * 7 : 0)]], s.dk, false); ln([[ex - 50, ey - ry + lid * 2 * ry - (f.sad ? k * 7 : 0)], [ex + 50, ey - ry + lid * 2 * ry + (f.sad ? k * 7 : 0)]], 7, INK, false); } } }); }
  if (id === 'kiah') for (const k of [-1, 1]) if ((f.lid || 0) < .9) for (const q of [0, 1]) ln([[k * 68 + T, -34 + q * 12], [k * 84 + T, -44 + q * 14]], 6);
  // kening
  const by = -66 - (f.brow || 0) * 18, ba = (f.ang || 0) * 14, bc = old ? '#8f8a94' : '#2b1c24'; for (const k of [-1, 1]) limbBrow(k * 40 + T * 1.1, by, k * ba, bc, old ? 17 : 12);
  // hidung
  const nr = old ? 27 : id === 'ustaz' ? 19 : 15; sh([[T * 1.5 - nr, 26], [T * 1.5 - nr * .5, 8], [T * 1.5 + nr * .5, 8], [T * 1.5 + nr, 26], [T * 1.5 + nr * .4, 40], [T * 1.5 - nr * .4, 40]], s.skin, { lw: 7 });
  if (old) { const m = f.must || 0; sh([[x, 40], [x + 34, 40 - m * 4], [x + 74, 62 - m * 14], [x + 60, 72 - m * 10], [x + 26, 66], [x, 58], [x - 26, 66], [x - 60, 72 - m * 10], [x - 74, 62 - m * 14], [x - 34, 40 - m * 4]], '#a9a4ae', { lw: 7 }); }
  // tutup kepala
  if (old) sh([[-112, -58], [-104, -118], [-62, -160], [0, -172], [62, -160], [104, -118], [112, -58], [56, -74], [0, -78], [-56, -74]], '#fffaf0', { in: () => { flat([[50, -190], [140, -190], [140, -40], [74, -60], [78, -120]], '#dcd3cc'); for (let i = -4; i < 5; i++) ln([[i * 26, -72], [i * 26 + 12, -92], [i * 26 + 24, -72]], 4, '#c9b9a4'); ln([[-120, -98], [0, -116], [120, -98]], 4, '#c9b9a4'); } });
  if (id === 'ustaz' || id === 'j1') sh([[-104, -58], [-92, -164], [-30, -180], [40, -180], [96, -162], [106, -58], [40, -74], [-40, -74]], id === 'j1' ? '#7a2b3a' : '#2a2232', { sm: false, in: () => flat([[44, -200], [130, -200], [130, -40], [58, -60]], id === 'j1' ? '#5d1d2b' : '#17111d', false) });
  if (id === 'j2') sh([[-104, -56], [-90, -126], [0, -156], [90, -126], [104, -56], [0, -76]], '#4fb0d8', { in: () => ln([[-120, -92], [0, -110], [120, -92]], 6, '#fff') });
  if (id === 'aiman') { for (let i = 0; i < 6; i++) el(-78 + i * 31 + T * .3, -98 - 10 * Math.sin(i / 5 * PI), 27, 27, '#2b1c24', { ink: '#46303c', lw: 5 }); }
  if (id === 'kiah') { sh([[-104, 40], [-108, -40], [-62, -110], [62, -110], [108, -40], [104, 40], [84, -30], [48, -84], [-48, -84], [-84, -30]], '#ef7fa4', { lw: 6 }); sh([[-100, 40], [-60, 96], [0, 116], [60, 96], [100, 40], [150, 190], [0, 262], [-150, 190]], '#ef7fa4', { in: () => { flat([[40, 100], [170, 40], [190, 280], [60, 280]], '#d4608a'); ln([[-60, 110], [-30, 180], [-40, 250]], 5, '#b94773'); ln([[30, 120], [40, 190], [20, 250]], 5, '#b94773'); } }); star(0, 132, 17, '#ffcf33'); }
  for (let i = 0; i < (f.sweat || 0); i++) { const q = (f.t * 1.4 + i * .37) % 1, k = i % 2 ? 1 : -1; sh([[k * (118 + q * 46), -70 + q * 90 - 26], [k * (118 + q * 46) + 13, -60 + q * 90], [k * (118 + q * 46), -44 + q * 90], [k * (118 + q * 46) - 13, -60 + q * 90]], '#7fd4f5', { lw: 5 }); } }
function limbBrow(x, y, a, c, w) { limb([[x - 26, y - a], [x, y - 7], [x + 26, y + a]], w, c); }
export function hand(id, x, y, type = 'fist', r = 0, s = 1) { const k = CH[id].skin; g(x, y, s, r, () => {   // jari menghala ke atas
  if (type === 'palm') { for (const [a, l] of [[-.38, 58], [-.12, 68], [.14, 66], [.4, 54]]) limb([[Math.sin(a) * 20, -18], [Math.sin(a) * l * 1.1, -Math.cos(a) * l - 12]], 19, k); limb([[20, 6], [50, -14]], 19, k); el(0, 0, 34, 36, k); ln([[-14, 8], [4, 14], [18, 6]], 5, CH[id].dk); }
  else if (type === 'point') { limb([[-4, -16], [-4, -78]], 20, k); el(0, 2, 32, 31, k); for (const i of [0, 1, 2]) ln([[4 + i * 9, -18 + i * 3], [6 + i * 9, 2]], 5); }
  else { el(0, 0, 31, 29, k); for (const i of [-1, 0, 1]) ln([[i * 12, -22], [i * 12, -5]], 5); } }); }
export function tasbih(x, y, r, a, blur) { const n = 17; if (blur) { for (const [q, c] of [[1, 'rgba(255,255,255,.35)'], [.8, 'rgba(255,214,90,.5)'], [.55, 'rgba(255,255,255,.4)']]) el(x, y, r * 1.5 * q, r * 1.5 * q, c, { lw: 5, ink: 'rgba(38,24,43,.6)' }); for (let i = 0; i < 9; i++) { const u = a * 3 + i * TAU / 9; el(x + Math.cos(u) * r * 1.35, y + Math.sin(u) * r * 1.35, 13, 13, '#8a4a26', { lw: 5 }); } return; }
  for (let i = 0; i < n; i++) { const u = i / n * TAU + a; el(x + Math.cos(u) * r * .55, y + r * .95 + Math.sin(u) * r, 10.5, 10.5, i ? '#a35a2e' : '#ffcf33', { lw: 5 }); } }
// duduk bersila; p.lean radian; p.L/p.R = {x,y,type,r}; muka = f
export function sit(id, f = {}, p = {}) { const s = CH[id], L = p.L || { x: -128, y: 300 }, R = p.R || { x: 128, y: 300 }, le = p.lean || 0, sq = 1 + (p.br || 0);
  flatE(0, 404, 250, 34, 'rgba(38,24,43,.25)');
  const kain = id === 'mail' ? '#a8434f' : id === 'j1' ? '#44566e' : id === 'j2' ? '#5b7d54' : '#5a5f86';
  for (const k of [-1, 1]) el(k * 74, 392, 46, 21, s.skin);
  sh([[-100, 268], [100, 268], [196, 306], [222, 356], [170, 396], [0, 390], [-170, 396], [-222, 356], [-196, 306]], kain, { in: () => { for (let i = -5; i < 6; i++) { ln([[i * 46, 250], [i * 54, 420]], 5, 'rgba(255,240,200,.45)'); } for (let j = 0; j < 4; j++) ln([[-240, 292 + j * 34], [0, 280 + j * 34], [240, 292 + j * 34]], 5, 'rgba(20,10,40,.3)'); } }); ln([[-150, 352], [-20, 330], [60, 366], [150, 372]], 7);
  g(0, 300, 1, le, () => g(0, -300, 1, 0, () => { const a = 1 / sq;
    sh([[-46, 108], [46, 108], [104, 134], [116, 200], [106 * sq + 8, 300], [-106 * sq - 8, 300], [-116, 200], [-104, 134]], s.top, { in: () => flat([[40, 90], [150, 90], [150, 320], [50, 320], [74, 210]], s.topD) }); ln([[0, 122], [0, 190]], 6); for (const i of [0, 1, 2]) flatE(0, 140 + i * 22, 5, 5, '#ffcf33');
    g(0, f.dy || 0, 1, f.rot || 0, () => head(id, f)); }));
  const S = (k) => { const c = Math.cos(le), q = Math.sin(le), x = k * 98, y = 158 - 300; return [x * c - y * q, x * q + y * c + 300]; };
  for (const [k, Q] of [[-1, L], [1, R]]) { const a = S(k), m = Q.e || [(a[0] + Q.x) / 2 + k * 52, (a[1] + Q.y) / 2 + 8]; limb([a, m, [Q.x, Q.y]], 54, s.top); Q.pre && Q.pre(); hand(id, Q.x, Q.y, Q.type, Q.r || 0, 1.05); Q.post && Q.post(); } }
export function stand(id, f = {}, p = {}) { const s = CH[id], L = p.L || { x: -150, y: 400 }, R = p.R || { x: 150, y: 400 }, st = Math.sin(p.walk || 0) * (p.walk ? 1 : 0);
  if (id === 'kiah') { for (const k of [-1, 1]) el(k * 54 + k * st * 26, 846 - Math.max(0, k * st) * 26, 50, 22, '#6d4f8e'); sh([[-120, 400], [120, 400], [164 + st * 14, 830], [-164 + st * 14, 830]], '#e2b23a', { sm: false, in: () => { flat([[40, 380], [260, 380], [260, 860], [70, 860]], '#b98c20', false); for (let i = 0; i < 4; i++) ln([[-200, 480 + i * 96], [200, 480 + i * 96]], 6, '#fff3c4'); } }); }
  else { for (const k of [-1, 1]) { limb([[k * 46, 430], [k * 52 + k * st * 20, 800]], 74, '#46597e'); el(k * 62 + k * st * 20, 846, 62, 26, '#fff'); } }
  sh([[-46, 108], [46, 108], [108, 136], [122, 230], [118, 470], [-118, 470], [-122, 230], [-108, 136]], s.top, { in: () => { flat([[44, 90], [170, 90], [170, 490], [60, 490], [80, 260]], s.topD); if (id === 'kiah') for (let i = 0; i < 12; i++) { const x = -100 + h(i) * 200, y = 260 + h(i, 2) * 200; for (let k = 0; k < 5; k++) flatE(x + Math.cos(k * 1.257) * 10, y + Math.sin(k * 1.257) * 10, 7, 7, '#ffe9a8'); flatE(x, y, 6, 6, '#ef7fa4'); } } });
  if (id === 'aiman') { sh([[-92, 330], [92, 330], [104, 420], [-104, 420]], s.topD, { sm: false, lw: 7 }); sh([[-70, 112], [0, 158], [70, 112], [86, 150], [0, 196], [-86, 150]], s.topD, { lw: 7 }); for (const k of [-1, 1]) ln([[k * 26, 176], [k * 28, 236]], 7, '#fff'); }
  g(0, f.dy || 0, 1, f.rot || 0, () => head(id, f));
  for (const [k, Q] of [[-1, L], [1, R]]) { const a = [k * 104, 172], m = Q.e || [(a[0] + Q.x) / 2 + k * 46, (a[1] + Q.y) / 2 + 16]; limb([a, m, [Q.x, Q.y]], 56, s.top); hand(id, Q.x, Q.y, Q.type, Q.r || 0, 1.1 * (Q.s || 1)); } }
