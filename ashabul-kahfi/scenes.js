// ---------- scenes: Ashabul Kahfi ----------
// Every scene draws back → front. Stage px: the front plane, origin at the screen centre (±960 × ±540 at zoom 1).
const SH = {};
const XB = mk(W, H), xb = XB.getContext('2d');   // a scene's own scratch frame (PREV belongs to main's dissolves)
const SCN = [];
// p: first paragraph; lead: seconds before its first word; tr: transition into this scene (dissolve | dark | curtain)
function scene(p, draw, o = {}) { SCN.push({ p, draw, lead: o.lead ?? .7, tr: o.tr || 'dissolve', trD: o.trD ?? 1.0, at: o.at }); }
const LAD = {   // value ladders: back (light, translucent) → front (dark, opaque)
  night: ['#0a1330', '#6a86c2', '#3f5a92', '#0e1532'],
  dusk: ['#f0c890', '#c07850', '#6a3020', '#1e0e08'],
  tyr: ['#2a1838', '#8a6a9a', '#5a3f6c', '#1c1024'],
  cave: ['#060a1c', '#7d8fb8', '#4e5f8c', '#0d0a10'],
  green: ['#e8dcb0', '#9fb07a', '#5a7442', '#18200e'],
};
// Quran text: Rasm Uthmani, copied verbatim from the Madinah-mushaf text (Tanzil Uthmani via alquran.cloud); excerpts cut at word boundaries
const AR = {
  a23: 'وَلَا تَقُولَنَّ لِشَا۟ىْءٍ إِنِّى فَاعِلٌۭ ذَٰلِكَ غَدًا ﴿٢٣﴾ إِلَّآ أَن يَشَآءَ ٱللَّهُ',
  a9: 'أَمْ حَسِبْتَ أَنَّ أَصْحَٰبَ ٱلْكَهْفِ وَٱلرَّقِيمِ كَانُوا۟ مِنْ ءَايَٰتِنَا عَجَبًا',
  a13: 'إِنَّهُمْ فِتْيَةٌ ءَامَنُوا۟ بِرَبِّهِمْ وَزِدْنَٰهُمْ هُدًۭى',
  a14: 'رَبُّنَا رَبُّ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضِ',
  a10: 'رَبَّنَآ ءَاتِنَا مِن لَّدُنكَ رَحْمَةًۭ وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًۭا',
  a11: 'فَضَرَبْنَا عَلَىٰٓ ءَاذَانِهِمْ فِى ٱلْكَهْفِ سِنِينَ عَدَدًۭا',
  a18: 'وَتَحْسَبُهُمْ أَيْقَاظًۭا وَهُمْ رُقُودٌۭ',
  a21: 'لِيَعْلَمُوٓا۟ أَنَّ وَعْدَ ٱللَّهِ حَقٌّۭ',
  a25: 'وَلَبِثُوا۟ فِى كَهْفِهِمْ ثَلَٰثَ مِا۟ئَةٍۢ سِنِينَ وَٱزْدَادُوا۟ تِسْعًۭا',
  a22: 'قُل رَّبِّىٓ أَعْلَمُ بِعِدَّتِهِم',
  hadis: 'مَنْ حَفِظَ عَشْرَ آيَاتٍ مِنْ أَوَّلِ سُورَةِ الْكَهْفِ عُصِمَ مِنَ الدَّجَّالِ',
};
const arStrip = (s, size = 62) => strip(s, { font: `700 ${size}px Amiri`, size, rtl: true, padY: 30, lh: size * 1.6 });
const ref = (s) => strip(s, { font: '600 30px "Cormorant Garamond"', size: 30, padX: 26, padY: 14, col: '#5a1a12', border: false });

function hills(col, w, h, n, lo, hi, seed, trans = .6) { return sheet(w, h, col, (g) => ridge(g, w, h, randRidge(w, h, n, lo, hi, seed)), { trans }); }
function dunes(col, w, h, seed, trans) {
  return sheet(w, h, col, (g) => { const pts = randRidge(w, h, 5, h * .35, h * .75, seed); g.beginPath(); g.moveTo(0, h);
    pts.forEach(([x, y], i) => { const px = i ? pts[i - 1][0] : 0; g.bezierCurveTo(px + (x - px) * .4, h - (i ? pts[i - 1][1] : y), px + (x - px) * .6, h - y, x, h - y); });
    g.lineTo(w, h); g.fill(); }, { trans });
}
function citySheet(col, w, h, seed, o = {}, trans = .5) {
  let wins; const S = sheet(w, h, col, (g) => { wins = houses(g, w, h, seed, o); if (o.palms) withSeed(seed + 1, () => { for (let i = 0; i < o.palms; i++) palm(g, rnd(0, w), h, rnd(130, 220), rnd(-.15, .15)); }); winHoles(g, wins); },
    { trans, glowDraw: (g, w, h) => winGlow(g, wins) });
  S.wins = wins; return S;
}
function ground(col, w, h, trans = .05) { return sheet(w, h, col, (g) => { g.beginPath(); g.moveTo(0, 30); for (let i = 0; i <= 20; i++) g.lineTo(i * w / 20, 18 + withSeed(900 + i + w, () => rnd(-10, 14))); g.lineTo(w, h); g.lineTo(0, h); g.fill(); }, { trans }); }
function idol(g, x, y, s) { g.fillRect(x - 18 * s, y - 150 * s, 36 * s, 150 * s); g.beginPath(); g.moveTo(x - 30 * s, y - 150 * s); g.lineTo(x, y - 190 * s); g.lineTo(x + 30 * s, y - 150 * s); g.fill(); g.fillRect(x - 34 * s, y - 14 * s, 68 * s, 14 * s); }
const walkPh = (t, speed = .9) => t * speed % 1;

function build() {
  SH.curtL = sheet(1100, 1300, '#120b07', (g, w, h) => { g.fillRect(0, 0, w, h); cut(g, c => { for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(w - 60, 150 + i * 200, 26, 0, 7); c.fill(); } }); }, { trans: .05 });
  SH.curtR = sheet(1100, 1300, '#120b07', (g, w, h) => { g.fillRect(0, 0, w, h); cut(g, c => { for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(60, 250 + i * 200, 26, 0, 7); c.fill(); } }); }, { trans: .05 });
  // S01 room
  SH.roomWall = sheet(2600, 1500, '#1a1209', (g, w, h) => { g.fillRect(0, 0, w, h); cut(g, c => archWin(c, w / 2 - 430, 250, 860, 760)); }, { trans: .06 });
  SH.roomLattice = sheet(860, 420, '#20160c', (g, w, h) => { g.lineWidth = 8; for (let i = -2; i < 11; i++) { g.beginPath(); g.moveTo(i * 90, 0); g.lineTo(i * 90 + 200, h); g.stroke(); g.beginPath(); g.moveTo(i * 90 + 200, 0); g.lineTo(i * 90, h); g.stroke(); } }, { trans: .1 });
  SH.mat = sheet(1500, 110, '#3a2414', (g, w, h) => { g.beginPath(); g.moveTo(40, 0); g.lineTo(w - 40, 0); g.lineTo(w, h); g.lineTo(0, h); g.fill(); cut(g, c => { for (let i = 0; i < 30; i++) c.fillRect(70 + i * 46, 30, 18, 6); }); }, { trans: .1 });
  SH.city1 = citySheet(LAD.tyr[1], 1900, 420, 11, { dome: .2, minH: 120, maxH: 300 }, .7);
  SH.palace = sheet(520, 460, '#4e3c5c', (g, w, h) => { g.fillRect(60, 200, 400, 260); g.beginPath(); g.arc(260, 200, 130, Math.PI, 0); g.fill(); g.fillRect(20, 90, 50, 370); g.fillRect(450, 90, 50, 370);
    g.beginPath(); g.moveTo(10, 90); g.lineTo(45, 30); g.lineTo(80, 90); g.fill(); g.beginPath(); g.moveTo(440, 90); g.lineTo(475, 30); g.lineTo(510, 90); g.fill(); g.fillRect(256, 20, 8, 60);
    cut(g, c => { archWin(c, 230, 330, 60, 130); [100, 160, 330, 390].forEach(x => archWin(c, x, 260, 30, 50)); }); },
    { trans: .6, glowDraw: (g, w, h) => { archWin(g, 230, 330, 60, 130); [100, 160, 330, 390].forEach(x => archWin(g, x, 260, 30, 50)); } });
  SH.banner = [0, 1, 2, 3].map(k => sheet(110, 70, ['#b8402a', '#2e6a78', '#c89a3a', '#6a7a3a'][k], (g, w, h) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); if (k % 2 === 0) g.lineTo(w * .7, h / 2); g.lineTo(w, h); g.lineTo(0, h); g.fill(); if (k >= 2) cut(g, c => { c.beginPath(); c.arc(50, 35, 13, 0, 7); c.fill(); }); }, { trans: .5 }));
  SH.farHills = hills('#9a86a6', 3400, 380, 9, 120, 300, 3, .85);
  SH.s300 = strip('300+ TAHUN', { size: 110 });
  // S02 title in a box on a table
  SH.title = strip('AL-KAHFI', { size: 150, padX: 70 });
  SH.titleSub = strip('Kisah Penghuni Gua', { font: 'italic 500 56px "Cormorant Garamond"', size: 56, border: false, padY: 18 });
  SH.boxFrame = sheet(2300, 1320, '#3b2414', (g, w, h) => { g.fillRect(0, 0, w, h); cut(g, c => c.fillRect(130, 120, w - 260, h - 240)); }, { trans: 0, rimCol: '#ffcf8a', rim: .7 });
  SH.table = sheet(3600, 700, '#140c07', (g, w, h) => g.fillRect(0, 0, w, h), { trans: 0, rim: .8, rimPx: 4 });
  SH.mosqueFar = sheet(900, 420, '#5a4a6a', (g, w, h) => { g.fillRect(140, 200, 620, 220); g.beginPath(); g.arc(450, 200, 170, Math.PI, 0); g.fill(); g.fillRect(60, 40, 44, 380); g.fillRect(796, 40, 44, 380);
    g.beginPath(); g.moveTo(52, 40); g.lineTo(82, -10); g.lineTo(112, 40); g.fill(); g.beginPath(); g.moveTo(788, 40); g.lineTo(818, -10); g.lineTo(848, 40); g.fill(); cut(g, c => [220, 330, 450, 570, 680].forEach(x => archWin(c, x - 22, 280, 44, 90))); },
    { trans: .5, glowDraw: (g, w, h) => [220, 330, 450, 570, 680].forEach(x => archWin(g, x - 22, 280, 44, 90)) });
  // S03 desert: Makkah → Madinah
  SH.duneFar = dunes(LAD.dusk[1], 4200, 420, 21, .8); SH.duneMid = dunes(LAD.dusk[2], 4200, 360, 23, .4); SH.duneFront = dunes(LAD.dusk[3], 4600, 260, 25, .06);
  SH.mekkah = citySheet('#7a4630', 1500, 300, 31, { dome: 0, minW: 80, maxW: 140, minH: 70, maxH: 160, palms: 3 }, .45);
  SH.madinah = citySheet('#7a4630', 1300, 300, 33, { dome: .1, minW: 90, maxW: 150, minH: 80, maxH: 170, palms: 6 }, .45);
  SH.jabal = hills('#8a4a32', 2600, 460, 5, 200, 420, 35, .6);
  SH.door = sheet(320, 420, '#2a140a', (g, w, h) => { g.fillRect(0, 0, w, h); cut(g, c => archWin(c, 90, 90, 140, 330)); }, { trans: .1, glowDraw: (g, w, h) => archWin(g, 90, 90, 140, 330) });
  SH.q = ['1', '2', '3'].map(n => strip(n, { size: 70, padX: 30, padY: 16 }));
  SH.qIcon = [
    sheet(200, 150, '#2a140a', (g, w, h) => { g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w / 2, -h * .6, w, h); g.fill(); cut(g, c => { c.beginPath(); c.moveTo(60, h); c.quadraticCurveTo(w / 2, 20, 140, h); c.fill(); }); }, { trans: .2, glowDraw: (g, w, h) => { g.beginPath(); g.moveTo(60, h); g.quadraticCurveTo(w / 2, 20, 140, h); g.fill(); } }),
    sheet(220, 150, '#2a140a', (g, w, h) => { g.fillRect(0, h - 20, w, 20); cut(g, c => { c.beginPath(); c.arc(30, h - 20, 26, Math.PI, 0); c.fill(); c.beginPath(); c.arc(w - 30, h - 20, 26, Math.PI, 0); c.fill(); }); g.lineWidth = 4; g.setLineDash([10, 10]); g.beginPath(); g.moveTo(30, h - 60); g.quadraticCurveTo(w / 2, 0, w - 30, h - 60); g.stroke(); }, { trans: .2, glowDraw: (g, w, h) => { g.beginPath(); g.arc(30, 130, 26, Math.PI, 0); g.fill(); g.beginPath(); g.arc(190, 130, 26, Math.PI, 0); g.fill(); } }),
    sheet(150, 170, '#2a140a', (g, w, h) => { g.beginPath(); g.moveTo(w / 2, 0); g.bezierCurveTo(w, 60, w * .9, h, w / 2, h); g.bezierCurveTo(w * .1, h, 0, 60, w / 2, 0); g.fill(); cut(g, c => { c.beginPath(); c.moveTo(w / 2, 40); c.bezierCurveTo(w * .8, 80, w * .7, h - 20, w / 2, h - 20); c.bezierCurveTo(w * .3, h - 20, w * .2, 80, w / 2, 40); c.fill(); }); },
      { trans: .2, glowDraw: (g, w, h) => { g.beginPath(); g.moveTo(75, 40); g.bezierCurveTo(120, 80, 105, 150, 75, 150); g.bezierCurveTo(45, 150, 30, 80, 75, 40); g.fill(); } }),
  ];
  SH.refIbnIshaq = ref('Riwayat sirah Ibn Ishaq');
  // S04 Makkah night: one lit window, nights pass
  SH.mHillsFar = hills(LAD.night[1], 3000, 460, 6, 220, 420, 41, .8);
  SH.mCity = citySheet(LAD.night[2], 2600, 330, 43, { dome: 0, minH: 80, maxH: 190, winP: .3 }, .4);
  SH.mHouse = sheet(420, 360, LAD.night[3], (g, w, h) => { g.fillRect(0, 40, w, h - 40); g.fillRect(20, 20, w - 40, 22); cut(g, c => archWin(c, w / 2 - 40, 130, 80, 120)); }, { trans: .05, glowDraw: (g, w, h) => archWin(g, 170, 130, 80, 120) });
  SH.mFront = ground(LAD.night[3], 3200, 300);
  SH.days = Array.from({ length: 15 }, (_, i) => strip(`hari ${i + 1}`, { size: 54, padX: 26, padY: 14, border: false }));
  // S05 revelation
  SH.a23 = arStrip(AR.a23, 56); SH.ref23 = ref('Al-Kahfi 18 : 23–24');
  SH.insya = strip('إِنْ شَاءَ اللَّهُ', { font: '700 120px Amiri', size: 120, rtl: true, col: '#3a2408', padY: 30, lh: 190 });
  SH.surah = strip('سُورَةُ الْكَهْفِ', { font: '700 96px Amiri', size: 96, rtl: true, padY: 26, lh: 150 });
  SH.rays = sheet(1800, 1800, '#2a1a08', (g, w, h) => { g.fillRect(0, 0, w, h); cut(g, c => { for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; c.beginPath(); c.moveTo(w / 2, h / 2); c.arc(w / 2, h / 2, w, a, a + .09); c.fill(); } c.beginPath(); c.arc(w / 2, h / 2, 170, 0, 7); c.fill(); }); }, { trans: .1, glowDraw: (g, w, h) => { for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.beginPath(); g.moveTo(900, 900); g.arc(900, 900, 900, a, a + .09); g.fill(); } g.beginPath(); g.arc(900, 900, 170, 0, 7); g.fill(); } });
  // S06 sky
  SH.a9 = arStrip(AR.a9, 54); SH.ref9 = ref('Al-Kahfi 18 : 9');
  SH.skyHills1 = hills('#2a3560', 3400, 520, 7, 200, 470, 51, .5); SH.skyHills2 = hills('#141a33', 3400, 360, 9, 90, 300, 53, .2); SH.skyFront = ground('#05070f', 3400, 260);
  // S07–S09 the tyrant's city
  SH.tSky = hills(LAD.tyr[1], 3600, 300, 8, 80, 220, 61, .8);
  SH.tCity = citySheet(LAD.tyr[2], 3600, 380, 63, { dome: .25, minH: 120, maxH: 280, winP: .5 }, .45);
  SH.tPalace = sheet(900, 640, LAD.tyr[2], (g) => { g.fillRect(100, 280, 700, 360); g.beginPath(); g.arc(450, 280, 220, Math.PI, 0); g.fill(); [30, 790].forEach(x => { g.fillRect(x, 120, 80, 520); g.beginPath(); g.moveTo(x - 10, 120); g.lineTo(x + 40, 40); g.lineTo(x + 90, 120); g.fill(); });
    cut(g, c => { archWin(c, 400, 450, 100, 190); [180, 280, 580, 680].forEach(x => archWin(c, x, 360, 46, 80)); }); }, { trans: .35, glowDraw: (g, w, h) => { archWin(g, 400, 450, 100, 190); [180, 280, 580, 680].forEach(x => archWin(g, x, 360, 46, 80)); } });
  SH.idols = sheet(1400, 260, '#120a18', (g, w, h) => { [120, 400, 1000, 1280].forEach((x, i) => idol(g, x, h, i % 2 ? .9 : 1.25)); g.fillRect(0, h - 16, w, 16); }, { trans: .05 });
  SH.tFront = ground(LAD.tyr[3], 3600, 260);
  SH.torch = sheet(40, 200, '#120a18', (g, w, h) => { g.fillRect(16, 40, 8, h - 40); g.beginPath(); g.moveTo(4, 40); g.lineTo(36, 40); g.lineTo(28, 60); g.lineTo(12, 60); g.fill(); }, { trans: .05 });
  SH.a13 = arStrip(AR.a13, 56); SH.ref13 = ref('Al-Kahfi 18 : 13');
  SH.a14 = arStrip(AR.a14, 64); SH.ref14 = ref('Al-Kahfi 18 : 14');
  SH.leave = ['Rumah', 'Keluarga', 'Harta', 'Masa depan'].map(s => strip(s, { font: 'italic 600 54px "Cormorant Garamond"', size: 54, padX: 26, padY: 12, border: false }));
  SH.tHomes = citySheet(LAD.tyr[3], 3000, 420, 71, { dome: .1, minW: 160, maxW: 260, minH: 180, maxH: 320, winP: .8 }, .08);
  // S10–S16 the cave
  SH.cHills1 = hills(LAD.cave[1], 3400, 560, 7, 240, 520, 81, .85); SH.cHills2 = hills(LAD.cave[2], 3400, 420, 9, 140, 360, 83, .5);
  SH.cMount = sheet(2600, 1300, '#1a1726', (g, w, h) => { g.beginPath(); g.moveTo(0, h); g.bezierCurveTo(300, h - 600, 700, h - 1150, 1250, h - 1180); g.bezierCurveTo(1800, h - 1200, 2200, h - 640, w, h); g.fill();
    g.fillStyle = '#050308'; g.beginPath(); g.moveTo(1170, h - 820); g.bezierCurveTo(1170, h - 930, 1220, h - 980, 1260, h - 980); g.bezierCurveTo(1310, h - 980, 1350, h - 930, 1350, h - 820); g.lineTo(1360, h - 805); g.lineTo(1160, h - 805); g.fill(); }, { trans: .1, shadowBlur: 18 });
  const ragged = (c, cx, cy, rx, ry, seed, amp = 50) => withSeed(seed, () => { c.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, k = 1 + (i % 48 ? rnd(-amp, amp) / Math.max(rx, ry) : 0); const x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); c.fill(); });
  // the cave from inside, looking at its back wall: a ragged rock frame
  SH.caveIn = sheet(2400, 1400, '#0d0a10', (g, w, h) => { g.fillRect(0, 0, w, h); cut(g, c => ragged(c, w / 2, h / 2 + 60, 900, 560, 7, 60)); }, { trans: .04, shadowBlur: 24 });
  SH.caveWall = sheet(2200, 1100, '#1a1522', (g, w, h) => { g.fillRect(0, 0, w, h); cut(g, c => ragged(c, w / 2, h / 2, 640, 300, 9, 50)); }, { trans: .1 });
  SH.caveDeep = sheet(1500, 760, '#2e2640', (g, w, h) => ragged(g, w / 2, h / 2, w / 2 - 30, h / 2 - 20, 11, 30), { trans: .4 });
  // the cave in section: chamber on the left, mouth open to the sky on the right
  SH.caveSide = sheet(2600, 1400, '#0d0a10', (g, w, h) => { g.fillRect(0, 0, w, h); cut(g, c => { ragged(c, w / 2 - 330, h / 2 + 20, 820, 380, 13, 40);
    withSeed(15, () => { c.beginPath(); c.moveTo(w / 2 + 200, h / 2 - 230); for (let i = 1; i <= 8; i++) c.lineTo(w / 2 + 200 + i * 140, h / 2 - 260 - i * 6 + rnd(-30, 30)); c.lineTo(w, h / 2 - 300); c.lineTo(w, h / 2 + 330); c.lineTo(w / 2 + 200, h / 2 + 330); c.fill(); }); }); }, { trans: .04, shadowBlur: 24 });
  SH.caveFloor = ground('#120e16', 3000, 400);
  SH.rocks = sheet(2800, 260, '#08060b', (g, w, h) => { withSeed(91, () => { for (let i = 0; i < 18; i++) { const x = rnd(0, w), r = rnd(40, 120); g.beginPath(); g.ellipse(x, h, r, r * rnd(.4, .9), 0, Math.PI, 0); g.fill(); } }); g.fillRect(0, h - 30, w, 30); }, { trans: .02 });
  SH.a10 = arStrip(AR.a10, 58); SH.ref10 = ref('Al-Kahfi 18 : 10');
  SH.rahmat = strip('Rahmat', { font: 'italic 600 60px "Cormorant Garamond"', size: 60, border: false, padY: 14 });
  SH.petunjuk = strip('Petunjuk', { font: 'italic 600 60px "Cormorant Garamond"', size: 60, border: false, padY: 14 });
  SH.a11 = arStrip(AR.a11, 56); SH.ref11 = ref('Al-Kahfi 18 : 11');
  SH.notTime = ['sejam', 'sehari', 'setahun'].map(s => strip(s, { font: 'italic 600 58px "Cormorant Garamond"', size: 58, padX: 28, padY: 14, border: false }));
  SH.a18 = arStrip(AR.a18, 58); SH.ref18 = ref('Al-Kahfi 18 : 18');
  SH.ref17 = ref('Al-Kahfi 18 : 17');
  SH.years = [50, 100, 150, 200, 250, 300].map(n => strip(`${n} tahun`, { size: 58, padX: 26, padY: 14, border: false }));
  SH.ref19 = ref('Al-Kahfi 18 : 19');
  // S17–S18 the new city
  SH.gHills = hills(LAD.green[1], 3400, 420, 7, 160, 380, 101, .8);
  SH.gCity = citySheet(LAD.green[2], 3600, 440, 103, { dome: .35, minW: 120, maxW: 220, minH: 160, maxH: 340, palms: 5, winP: .5 }, .4);
  SH.gFront = ground(LAD.green[3], 3600, 260);
  SH.stall = sheet(560, 420, '#1d2410', (g, w, h) => { g.fillRect(20, 160, w - 40, 260); g.beginPath(); g.moveTo(0, 170); g.lineTo(w / 2, 60); g.lineTo(w, 170); g.fill(); cut(g, c => c.fillRect(60, 230, w - 120, 90)); }, { trans: .05, glowDraw: (g, w, h) => g.fillRect(60, 230, 440, 90) });
  SH.coin = sheet(120, 120, '#9aa4b0', (g, w, h) => { g.beginPath(); g.arc(60, 60, 58, 0, 7); g.fill(); cut(g, c => { c.lineWidth = 3; c.beginPath(); c.arc(60, 60, 44, 0, 7); c.stroke(); c.beginPath(); c.arc(60, 60, 14, 0, 7); c.fill(); }); }, { trans: .3, rimCol: '#ffffff', rim: .8, glowDraw: (g, w, h) => { g.lineWidth = 3; g.beginPath(); g.arc(60, 60, 44, 0, 7); g.stroke(); } });
  // S19 rising lights; S20 discs; S21 mist; S22 lessons; S23 lamps; S24 the table
  SH.a21 = arStrip(AR.a21, 62); SH.ref21 = ref('Al-Kahfi 18 : 21');
  SH.nHills = hills('#1a2240', 3600, 420, 9, 120, 340, 111, .4); SH.nFront = ground('#04060c', 3600, 240);
  SH.a25 = arStrip(AR.a25, 58); SH.ref25 = ref('Al-Kahfi 18 : 25');
  SH.n300 = strip('300', { size: 120, padX: 40 }); SH.n309 = strip('309', { size: 120, padX: 40 });
  SH.sunL = strip('tahun matahari', { font: 'italic 500 44px "Cormorant Garamond"', size: 44, border: false, padY: 10 });
  SH.moonL = strip('tahun bulan', { font: 'italic 500 44px "Cormorant Garamond"', size: 44, border: false, padY: 10 });
  SH.a22 = arStrip(AR.a22, 66); SH.ref22 = ref('Al-Kahfi 18 : 22');
  SH.counts = ['3 + 1', '5 + 1', '7 + 1'].map(s => strip(s, { size: 64, padX: 28, padY: 14 }));
  SH.lesson = ['Pertama', 'Kedua', 'Ketiga'].map(s => strip(s, { size: 58, padX: 28, padY: 14 }));
  SH.les3 = strip('إِنْ شَاءَ اللَّهُ', { font: '700 84px Amiri', size: 84, rtl: true, padY: 24, lh: 130 });
  SH.panel = sheet(560, 700, '#1a1009', (g, w, h) => { g.fillRect(0, 0, w, h); cut(g, c => c.fillRect(30, 30, w - 60, h - 60)); }, { trans: 0, rim: .7 });
  SH.lHills = [hills('#8a6a9a', 520, 260, 4, 60, 200, 121, .7), hills('#7d8fb8', 520, 260, 4, 80, 210, 123, .7), hills('#c07850', 520, 260, 4, 60, 190, 125, .7)];
  SH.lFront = [ground('#1c1024', 540, 160), ground('#0d0a10', 540, 160), ground('#1e0e08', 540, 160)];
  SH.lCave = sheet(300, 240, '#0d0a10', (g, w, h) => { g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w / 2, -h * .7, w, h); g.fill(); cut(g, c => { c.beginPath(); c.moveTo(90, h); c.quadraticCurveTo(w / 2, 60, 210, h); c.fill(); }); }, { trans: .05, glowDraw: (g, w, h) => { g.beginPath(); g.moveTo(90, 240); g.quadraticCurveTo(150, 60, 210, 240); g.fill(); } });
  SH.lHouse = sheet(220, 200, '#1e0e08', (g, w, h) => { g.fillRect(0, 50, w, h - 50); g.beginPath(); g.moveTo(-10, 55); g.lineTo(w / 2, 0); g.lineTo(w + 10, 55); g.fill(); cut(g, c => archWin(c, 85, 100, 50, 80)); }, { trans: .05, glowDraw: (g, w, h) => archWin(g, 85, 100, 50, 80) });
  SH.hadis = arStrip(AR.hadis, 56); SH.refM = ref('Hadis riwayat Muslim');
  SH.ten = strip('١٠', { font: '700 110px Amiri', size: 110, padY: 20, lh: 160 });
  SH.comment = strip('Tulis jawapan anda di ruangan komen', { font: 'italic 600 52px "Cormorant Garamond"', size: 52, padY: 18 });
  SH.jumaat = strip('Jumaat ini, bacalah Surah Al-Kahfi', { size: 64, padX: 50 });
  SH.lamp = sheet(760, 470, '#3b2414', (g, w, h) => { g.fillRect(0, 0, w, h); cut(g, c => c.fillRect(40, 40, w - 80, h - 80)); }, { trans: 0, rim: .8, rimCol: '#ffcf8a' });
  SH.rehal = sheet(420, 260, '#0b0705', (g, w, h) => { g.beginPath(); g.moveTo(0, 60); g.lineTo(w / 2, 150); g.lineTo(w, 60); g.lineTo(w - 30, 90); g.lineTo(w / 2, 190); g.lineTo(30, 90); g.fill();
    g.beginPath(); g.moveTo(w / 2 - 20, 150); g.lineTo(80, h); g.lineTo(110, h); g.lineTo(w / 2, 190); g.lineTo(w - 110, h); g.lineTo(w - 80, h); g.lineTo(w / 2 + 20, 150); g.fill();
    g.beginPath(); g.moveTo(40, 30); g.lineTo(w / 2, 115); g.lineTo(w - 40, 30); g.lineTo(w - 50, 50); g.lineTo(w / 2, 140); g.lineTo(50, 50); g.fill(); }, { trans: 0, rim: .6 });
  SH.room = sheet(3600, 1800, '#0b0705', (g, w, h) => g.fillRect(0, 0, w, h), { trans: 0, shadow: false });
  SH.miniCave = sheet(640, 380, '#0d0a10', (g, w, h) => { g.beginPath(); g.moveTo(0, h); g.bezierCurveTo(120, 80, 520, 80, w, h); g.fill(); cut(g, c => { c.beginPath(); c.moveTo(250, h); c.quadraticCurveTo(320, 170, 390, h); c.fill(); }); }, { trans: .05, glowDraw: (g, w, h) => { g.beginPath(); g.moveTo(250, 380); g.quadraticCurveTo(320, 170, 390, 380); g.fill(); } });
  SH.miniHills = hills('#7d8fb8', 680, 260, 4, 80, 220, 131, .8);
}

function caveBack(warm, o = {}) {   // inside, facing the back wall; warm 0 (blue dark) … 1 (lamp-gold)
  lightAt(...scr(0, 40, .6), lerp(450, 900, warm), mixc('#6a7cb0', '#ffb060', warm), lerp(.35, 1.0, warm));
  sky([[0, mixc('#04060f', '#1a0e06', warm)], [1, mixc('#0c1020', '#2a180c', warm)]], { glow: .5 });
  put(SH.caveDeep, 0, 10, .6, { lit: lerp(.5, 1.2, warm), glow: 0 });
  put(SH.caveWall, 0, 20, .45, { lit: lerp(.15, .6, warm) });
  put(SH.caveFloor, 0, 360, .2, { lit: .25 * warm });
}
function caveFront(s = 1) { put(SH.caveIn, 0, 0, .05, { lit: .03, s }); }
const GY = 340;   // ground line (stage px) for most scenes: clear of the subtitle band

// ===== S01 — "Bayangkan kau pejam mata": a sleeper; through the window, the world changes =====
scene(0, (t) => {
  const t1 = PT(2), spin = seg(t, WT(0, 'Tapi') - .3, WT(1, 'tahun', 0, true)), ang = spin * spin * 80, day = Math.sin(ang) * .5 + .5, dk = day * spin;
  CAM.y = lerp(40, -20, eio(seg(t, 0, t1))); CAM.z = lerp(1.0, 1.1, eio(seg(t, 0, t1)));
  const lx = scr(0, -150, .9); lightAt(lx[0], lx[1], 700, mixc('#9fb4ff', '#ffcf8a', dk + .25 * (1 - spin)), .9);
  sky([[0, mixc('#0a1330', '#7a96c8', dk)], [1, mixc('#24305a', '#ecc89a', dk)]], { glow: .7 });
  stars(5, 70, .97, .7 * (1 - dk));
  disc(Math.cos(ang) * 300, -230 - Math.abs(Math.sin(ang)) * 80, .96, 34, dk > .5 ? '#ffd27a' : '#e8ecff', .95);
  put(SH.farHills, 0, 60, .9, { lit: 1 });
  const k = Math.floor(spin * 7.99) % 4;   // the banner changes: the king has changed
  put(SH.palace, 160, -20, .72, { glow: .6 * (1 - dk), lit: 1 });
  put(SH.banner[k], 210, -300, .72, { lit: 1, rot: .05 * Math.sin(t * 2) });
  put(SH.city1, -60, 160, .55, { glow: .85 * (1 - dk), lit: 1 });
  // friends, family, foes: three far figures fade one by one on their words
  ['Kawan', 'keluarga', 'musuh'].forEach((w, i) => { const a = 1 - seg(t, WT(0, w) + .2, WT(0, w) + 1.2); figure('person', -380 + i * 90, 300, .5, 120, { pose: 'stand' }, { a, col: '#3a2a4a', lit: .3 }); });
  put(SH.roomLattice, 0, -40, .22, { lit: .25, a: .55 });
  put(SH.roomWall, 0, 0, .15, { lit: .12 });
  put(SH.mat, 0, 330, .06, { lit: .2 });
  figure('person', 0, 318, .05, 300, { pose: 'stand' }, { lie: true, turn: 1, col: '#0c0705', lit: .3, rim: .7 });
  putStrip(SH.s300, 0, -360, .1, seg(t, WT(1, 'tidur') - .1, WT(1, 'tidur') + .6));
  post({ bloom: .22 });
}, { lead: 0 });

// ===== S02 — "Ini bukan filem…": the lamp on a table, the title cut in paper =====
scene(2, (t) => {
  const t0 = PT(2), out = eio(seg(t, t0 - .6, WT(2, 'Ini', 2) + .6));
  lightAt(W / 2, H * .42, 700, '#ffcf8a', 1);
  sky([[0, '#2a1838'], [1, '#5a3f6c']], { glow: .9 });
  stars(9, 60, .95, .6);
  disc(-330, -250, .93, 30, '#f4f0ff', .9, { phase: .45, bite: '#2c1a3a' });     // the crescent: Friday night
  put(SH.mosqueFar, 0, 120, .8, { glow: .9, lit: 1 });
  putStrip(SH.surah, 0, -160, .4, seg(t, WT(2, 'Surah') - .2, WT(2, 'Surah') + 1.2));
  putStrip(SH.title, 0, -10, .35, seg(t, WT(2, 'AlKahfi') - .1, WT(2, 'AlKahfi') + .9));
  putStrip(SH.titleSub, 0, 120, .3, seg(t, WT(2, 'AlKahfi') + .5, WT(2, 'AlKahfi') + 1.6));
  // pull out of the box: frame, then the dark room and the table
  const s = lerp(1.6, .78, out);
  CAM.z = 1;
  if (s < 1.5) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0b0705'; const fw = 2300 * s / 2, fh = 1320 * s / 2;
    ctx.fillRect(0, 0, W, H / 2 - fh); ctx.fillRect(0, H / 2 + fh, W, H); ctx.fillRect(0, 0, W / 2 - fw, H); ctx.fillRect(W / 2 + fw, 0, W, H);
    const sp = ctx.createRadialGradient(W / 2, H / 2 + fh, 10, W / 2, H / 2 + fh, 900); sp.addColorStop(0, `rgba(255,190,110,${.35 * out})`); sp.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = sp; ctx.fillRect(0, 0, W, H);
  }
  put(SH.boxFrame, 0, 0, 0, { s, lit: 0, sh: 1.5 });
  // "Tapi sebelum kita masuk…": push back in
  const back = eio(seg(t, WT(3, 'masuk') - .5, PE(3)));
  if (back > 0) post({ bloom: .2, fade: back * .9 }); else post({ bloom: .2 });
}, { tr: 'dark' });

// ===== S03 — Quraisy send envoys from Makkah to Madinah; three questions =====
scene(4, (t) => {
  const t0 = PT(4), t1 = PE(5), trav = eio(seg(t, WT(4, 'Jadi') - .5, WT(4, 'Pendeta') - .3));
  CAM.x = lerp(-700, 900, trav) + lerp(0, 300, seg(t, WT(4, 'Pendeta'), t1)); CAM.y = 0; CAM.z = 1.02;
  const lx = scr(CAM.x * .3, -200, .9); lightAt(lx[0], lx[1], 900, '#ffcf8a', 1);
  sky([[0, '#f6d9a2'], [1, '#e9a86a']], { glow: .45 });
  disc(CAM.x * .3 + 300, -180, .97, 52, '#ffd27a', .9);
  put(SH.duneFar, 300, 170, .85, { lit: 1 });
  put(SH.mekkah, -900, 230, .6, { lit: .8, glow: .4 }); put(SH.jabal, -900, 120, .75, { lit: 1 });
  put(SH.madinah, 1400, 230, .6, { lit: .8, glow: .4 });
  put(SH.duneMid, 400, 330, .5, { lit: .6 });
  // the envoys ride
  const rx = lerp(-900, 1250, trav);
  for (let i = 0; i < 2; i++) figure('camel', rx - i * 150, 330, .3, 170, { ph: walkPh(t + i * .3, .7) * (trav > 0 && trav < 1 ? 1 : 0) }, { col: '#2a140a', lit: .3 });
  // the scholar in a lit doorway, three tokens
  const qd = WT(4, 'Pendeta');
  put(SH.door, 1600, 150, .3, { glow: .9 * seg(t, qd - 1, qd), lit: .3 });
  figure('person', 1600, 360, .3, 200, { pose: 'stand', arm: [[-.1, .2], [-1.2 * seg(t, qd, qd + .6), -.4]] }, { f: -1, col: '#1a0b05', a: seg(t, qd - 1, qd) });
  ['Pertama', 'Kedua', 'Ketiga'].forEach((w, i) => { const a = seg(t, WT(4, w), WT(4, w) + .5) * (1 - seg(t, PE(5) - .8, PE(5))), x = CAM.x * .984 - 420 + i * 300;   // pinned to the screen
    if (a > 0) { putStrip(SH.q[i], x, -360, .02, a); put(SH.qIcon[i], x, -200, .02, { a: ss(a), glow: a, lit: .3, s: .9 }); } });
  put(SH.duneFront, 0, 460, .1, { lit: .1 });
  putStrip(SH.refIbnIshaq, -620 + CAM.x * .82, -430, .02, seg(t, t0, t0 + .8) * (1 - seg(t, t0 + 7, t0 + 8)), { lit: .2 });
  post({ bloom: .2 });
}, { tr: 'curtain', trD: 1.4 });

// ===== S04 — the answer "esok", no InsyaAllah; nights pass, the moon changes =====
scene(6, (t) => {
  const t0 = PT(6), n0 = WT(7, 'Esoknya'), n1 = WT(7, 'mengejek', 0, true), nights = clamp((t - n0) / (n1 - n0)) * 15;
  CAM.x = 0; CAM.y = -20; CAM.z = lerp(1.0, 1.08, seg(t, t0, PE(7)));
  const ph = nights % 1, dk = Math.sin(ph * Math.PI) * .25 * (nights > 0 && nights < 15 ? 1 : 0);
  lightAt(...scr(-300, -250, .9), 800, '#b8c8f0', .9);
  sky([[0, mixc(LAD.night[0], '#3a4a80', dk)], [1, mixc('#24305a', '#6a7ab0', dk)]], { glow: .5 });
  stars(13, 160, .97, .9);
  const mp = nights > 0 ? ((Math.floor(nights) % 15) / 15) : .9;   // the moon's phase changes night by night
  disc(-300 + 80 * ph, -260 - 40 * Math.sin(ph * Math.PI), .95, 40, '#f4f0ff', .95, { phase: lerp(1.9, .2, mp), bite: '#0c1532' });
  put(SH.mHillsFar, 0, 120, .88, { lit: 1 });
  put(SH.mCity, 0, 250, .6, { glow: .7, lit: .8 });
  put(SH.mHouse, 80, 300, .35, { glow: 1, lit: .2 });       // the house in Makkah: the Prophet ﷺ is never shown
  // the mockers point at the window
  const mock = seg(t, WT(7, 'Quraisy') - .3, WT(7, 'Quraisy') + .6);
  for (let i = 0; i < 3; i++) figure('person', -560 + i * 110, 370, .15, 240, { pose: 'stand', arm: [[-.1, .1], [-1.5 * mock - .1 * Math.sin(t * 3 + i), -.1]] }, { col: '#05070f', lit: .1, a: mock });
  put(SH.mFront, 0, 480, .1, { lit: .05 });
  const di = Math.min(14, Math.floor(nights)); if (nights > 0) putStrip(SH.days[di], 600, -330, .1, 1, { a: 1 - seg(t, n1 + .8, n1 + 1.6) });
  post({ bloom: .25 });
}, { tr: 'dark' });

// ===== S05 — revelation: light bursts; ayat 23–24 and InsyaAllah =====
scene(8, (t) => {
  const t0 = PT(8), burst = eo(seg(t, t0 - .2, t0 + 1.6)), ins = WT(8, 'InsyaAllah');
  CAM.z = lerp(1.15, 1.0, burst); CAM.rot = .04 * (1 - burst) + .02 * Math.sin(t * .1);
  lightAt(W / 2, H / 2, lerp(200, 1100, burst), '#ffe2a0', lerp(.3, 1.3, burst));
  sky([[0, '#3a2408'], [1, '#1a0f04']], { glow: 1 });
  put(SH.rays, 0, 0, .7, { glow: .2 * burst, lit: 1, rot: t * .02, s: lerp(.7, 1.1, burst) });
  CAM.rot = 0;
  putStrip(SH.surah, 0, -330, .3, seg(t, WT(8, 'Surah') - .2, WT(8, 'Surah') + 1));
  putStrip(SH.a23, 0, -40, .25, seg(t, WT(8, 'teguran') - .2, WT(8, 'jangan') + .5));
  putStrip(SH.ref23, 0, 60, .2, seg(t, WT(8, 'ayat'), WT(8, 'ayat') + .6));
  const k = seg(t, ins - .3, ins + .6); putStrip(SH.insya, 0, 250, .15, k, { glow: 1 + .3 * Math.sin(t * 2) * k });
  post({ bloom: .32 });
}, { tr: 'dissolve', trD: 1.6 });

// ===== S06 — ayat 9: the sky over the ranges; tilt up into the stars =====
scene(10, (t) => {
  const t0 = PT(10), up = eio(seg(t, t0, PE(12)));
  CAM.y = lerp(200, -320, up); CAM.z = 1.04;
  lightAt(...scr(0, -500, .95), 900, '#c8d4ff', .8);
  sky([[0, '#02040e'], [1, '#141c3a']], { glow: .5 });
  stars(17, 420, .98, 1, { ymax: 500 });
  ['Langit', 'bumi', 'kehidupan', 'kematian'].forEach((w, i) => { const a = seg(t, WT(12, w), WT(12, w) + .6); if (a > 0) disc(-600 + i * 400, -420 - i % 2 * 60, .9, 6, '#ffe6b0', a, { halo: 9 }); });
  put(SH.skyHills1, 0, 260, .8, { lit: 1 }); put(SH.skyHills2, 0, 380, .5, { lit: .6 }); put(SH.skyFront, 0, 520, .15, { lit: .05 });
  putStrip(SH.a9, 0, -260, .35, seg(t, WT(11, 'adakah') - .3, WT(11, 'Kami', 0, true)));
  putStrip(SH.ref9, 0, -150, .3, seg(t, WT(11, 'ayat'), WT(11, 'ayat') + .6));
  post({ bloom: .25 });
}, { tr: 'dark', lead: .9 });

// ===== S07–S08 — the tyrant's city: everyone bows; the youths stand =====
const YOUTH = [[-120, 0], [-40, 12], [40, -6], [110, 10], [180, -4]];   // overlapping: their number is never clear
scene(13, (t) => {
  const t0 = PT(13), stand = WT(18, 'berdiri'), outW = eio(seg(t, PT(16), PT(16) + 6));
  CAM.x = lerp(-200, 120, seg(t, t0, PE(20))); CAM.y = lerp(60, 0, outW); CAM.z = lerp(1.25, 1.0, outW) + .12 * eio(seg(t, stand - 1, stand + 2)) - .12 * eio(seg(t, PT(19), PT(19) + 2));
  FOCUS = t > stand - .5 && t < PT(19) ? .15 : null;
  lightAt(...scr(200, -150, .85), 1000, '#ffb46a', 1);
  sky([[0, LAD.tyr[0]], [1, '#4a2a50']], { glow: .7 });
  put(SH.tSky, 0, 120, .9, { lit: 1 });
  put(SH.tCity, -200, 220, .7, { glow: .8, lit: .8 });
  put(SH.tPalace, 350, 120, .55, { glow: .9, lit: .7 });
  put(SH.banner[0], 350, -260, .55, { lit: 1, rot: .06 * Math.sin(t * 1.7) });
  put(SH.idols, 200, 330, .4, { lit: .2 });
  for (let i = 0; i < 5; i++) { put(SH.torch, -500 + i * 340, 300, .35, { lit: .2 }); disc(-500 + i * 340, 205, .35, 9, '#ffb060', .8 + .2 * Math.sin(t * 9 + i * 2), { halo: 6 }); }
  // the crowd bows toward the idols
  const bow = seg(t, PT(16) + 2, PT(16) + 4);
  for (let i = 0; i < 14; i++) { const x = -900 + i * 120 + (i % 2) * 30, b = clamp(bow * 1.2 - i * .02);
    figure('person', x, 355 + (i % 3) * 8, .22, 210 + (i % 3) * 10, { pose: b > .5 ? 'bow' : 'stand' }, { col: '#1c1024', lit: .1, f: 1 }); }
  // the youths: appear on "pemuda", stand upright when everyone else bows
  const app = seg(t, WT(13, 'pemuda') - .2, WT(13, 'pemuda') + .8);
  YOUTH.forEach(([x, dy], i) => figure('person', 520 + x, 385 + dy, .12, 270, { pose: 'stand', cloth: .4 }, { col: '#0b0610', lit: .15, a: app, rimCol: '#ffe0b0', rim: .6 + .3 * seg(t, stand - .2, stand + .5) }));
  put(SH.tFront, 0, 470, .08, { lit: .05 });
  putStrip(SH.a13, 0, -330, .2, seg(t, WT(14, 'sesungguhnya') - .2, WT(14, 'mereka', 3, true)) * (1 - seg(t, PT(15) + 1, PT(15) + 2)));
  putStrip(SH.ref13, 0, -235, .18, seg(t, WT(14, 'ayat'), WT(14, 'ayat') + .6) * (1 - seg(t, PT(15) + 1, PT(15) + 2)));
  putStrip(SH.a14, 0, -330, .2, seg(t, WT(18, 'Tuhan') - .2, WT(18, 'bumi', 0, true)) * (1 - seg(t, PT(19), PT(19) + 1)));
  putStrip(SH.ref14, 0, -235, .18, seg(t, WT(18, 'ayat'), WT(18, 'ayat') + .6) * (1 - seg(t, PT(19), PT(19) + 1)));
  post({ bloom: .22 });
}, { tr: 'curtain', trD: 1.4 });

// ===== S09 — leaving everything: the homes go dark behind them =====
scene(21, (t) => {
  const t0 = PT(21), go = seg(t, PT(23) - .5, PE(24) + 2);
  CAM.x = lerp(-400, 500, eio(seg(t, t0, PE(24) + 2))); CAM.z = 1.02;
  lightAt(...scr(CAM.x * .3 + 300, -200, .9), 900, '#c8a0e0', .8);
  sky([[0, '#140a20'], [1, '#3a2048']], { glow: .5 });
  stars(23, 120, .97, .7);
  disc(500, -300, .95, 34, '#f4f0ff', .9, { phase: 1.2, bite: '#1a0f28' });
  put(SH.tSky, 0, 140, .9, { lit: 1 });
  put(SH.tCity, 0, 240, .7, { glow: .5, lit: .7 });
  // the homes: windows go out one by one on "Rumah. Keluarga. Harta. Masa depan."
  const outs = ['Rumah', 'Keluarga', 'Harta', 'Masa'].map(w => WT(24, w));
  const lit = outs.filter(x => t > x + .2).length;
  put(SH.tHomes, -300, 300, .35, { glow: 1 - lit * .22, lit: .15 });
  outs.forEach((x, i) => { const a = seg(t, x, x + .4) * (1 - seg(t, x + 2.6, x + 3.2)); putStrip(SH.leave[i], -600 + i * 380, -300, .2, a); });
  const wx = lerp(-700, 1300, ss(go));
  YOUTH.forEach(([x, dy], i) => figure('person', wx + x * .8, 375 + dy, .12, 250, { pose: go > 0 && go < 1 ? 'walk' : 'stand', ph: walkPh(t + i * .23) }, { col: '#0b0610', lit: .1 }));
  put(SH.tFront, 0, 450, .08, { lit: .04 });
  post({ bloom: .22 });
}, { tr: 'dissolve' });

// ===== S10 — to the cave: they climb; inside it is dark and narrow, then it lights and opens wide =====
scene(25, (t) => {
  const t0 = PT(25), inside = seg(t, PT(26) - .6, PT(26) + .6), wide = seg(t, WT(27, 'luas') - .8, WT(27, 'luas') + 2.6);
  const climb = seg(t, t0 + .5, PT(26) - .3);
  // outside: the mountain at night, the walkers climb toward the dark mouth
  CAM.x = lerp(-200, 0, eio(climb)); CAM.y = lerp(60, -40, eio(climb)); CAM.z = lerp(1.0, 1.25, eio(climb));
  lightAt(...scr(-300, -300, .9), 900, '#9fb0d8', .8);
  sky([[0, '#050818'], [1, '#1a2340']], { glow: .5 });
  stars(29, 180, .98, .9);
  disc(-520, -330, .95, 30, '#e8ecff', .9, { phase: 1.3, bite: '#070b1e' });
  put(SH.cHills1, 0, 150, .9, { lit: 1 }); put(SH.cHills2, 0, 260, .75, { lit: .8 });
  put(SH.cMount, 120, 340, .3, { lit: .15 });
  YOUTH.forEach(([x, dy], i) => { const u = clamp(climb * 1.15 - i * .04); figure('person', lerp(-900, 80, u) + x * .4, lerp(GY + 20, 185, u) + dy * .2, .3, 90, { pose: u < 1 ? 'walk' : 'stand', ph: walkPh(t + i * .2) }, { col: '#0b0610', lit: .1, a: 1 - seg(u, .92, 1) }); });
  if (inside <= 0) { post({ bloom: .22 }); return; }
  xb.setTransform(1, 0, 0, 1, 0, 0); xb.clearRect(0, 0, W, H); xb.drawImage(cv, 0, 0);
  // inside: dark, narrow — then the light grows and the walls step back
  CAM.x = 0; CAM.y = 0; CAM.z = lerp(1.18, 1.0, eio(wide));
  caveBack(eio(wide) * .9 + .05);
  YOUTH.forEach(([x, dy], i) => figure('person', x * 1.3 - 40, GY + dy, .22, 230, { pose: 'stand' }, { col: '#0b0610', lit: .15, rim: .45 + .2 * wide }));
  caveFront(lerp(.78, 1.12, eio(wide)));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - ss(inside); ctx.drawImage(XB, 0, 0); ctx.globalAlpha = 1;
  post({ bloom: .22 + .14 * wide });
}, { tr: 'dark' });

// ===== S11 — the prayer, ayat 10: the strip, two lights =====
scene(28, (t) => {
  const t0 = PT(28), pray = seg(t, WT(29, 'berdoa') - .3, WT(29, 'berdoa') + 1.2), r = WT(32, 'Rahmat'), p = WT(32, 'petunjuk');
  CAM.z = lerp(1.0, 1.08, seg(t, t0, PE(33)));
  caveBack(.95);
  YOUTH.forEach(([x, dy], i) => figure('person', x * 1.3 - 40, GY + dy, .22, 230, { pose: pray > .5 ? 'raise' : 'stand' }, { col: '#0b0610', lit: .2, rim: .6 }));
  const out = 1 - seg(t, PT(32), PT(32) + 1);
  putStrip(SH.a10, 0, -300, .3, seg(t, PT(30) - .2, PE(30)) * out);
  putStrip(SH.ref10, 0, -200, .28, seg(t, WT(29, 'ayat'), WT(29, 'ayat') + .6) * out);
  const lr = seg(t, r - .2, r + .6), lp = seg(t, p - .2, p + .6);
  if (lr > 0) { disc(-330, -250, .3, 20, '#ffd890', lr, { halo: 8 }); putStrip(SH.rahmat, -330, -150, .28, lr); }
  if (lp > 0) { disc(330, -250, .3, 20, '#ffe8b0', lp, { halo: 8 }); putStrip(SH.petunjuk, 330, -150, .28, lp); }
  caveFront(1.12);
  post({ bloom: .3 });
}, { tr: 'dissolve' });

// ===== S12 — ayat 11: the light dims, they lie down; "not an hour, not a day, not a year" =====
scene(34, (t) => {
  const t0 = PT(34), dim = seg(t, t0, PE(34)), lie = seg(t, WT(34, 'tutup'), WT(34, 'tutup') + 1.5);
  CAM.z = lerp(1.08, 1.0, eio(seg(t, t0, PE(36))));
  caveBack(lerp(.95, .15, dim));
  YOUTH.forEach(([x, dy], i) => lie > .5 ? figure('person', -380 + i * 190, GY + 10, .22, 210, {}, { lie: true, turn: i % 2 ? -1 : 1, f: i % 2 ? -1 : 1, col: '#0b0610', lit: .25 })
    : figure('person', x * 1.3 - 40, GY + dy, .22, 230, { pose: 'kneel' }, { col: '#0b0610', lit: .3 }));
  const out = 1 - seg(t, PT(35) + .5, PT(35) + 1.5);
  putStrip(SH.a11, 0, -300, .3, seg(t, WT(34, 'maka') - .2, WT(34, 'lamanya', 0, true)) * out);
  putStrip(SH.ref11, 0, -200, .28, seg(t, t0, t0 + .6) * out);
  ['sejam', 'sehari', 'setahun'].forEach((w, i) => { const a = seg(t, WT(35, w) - .1, WT(35, w) + .4), x = -440 + i * 440;
    if (a > 0) { const fa = 1 - seg(t, PE(36), PE(36) + .6); putStrip(SH.notTime[i], x, -230, .25, a, { a: fa });
      const c = seg(t, WT(35, w) + .5, WT(35, w) + .9); if (c > 0) { layerT(.24); ctx.strokeStyle = `rgba(255,214,150,${.9 * c * fa})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 120, -230); ctx.lineTo(x - 120 + 240 * c, -230); ctx.stroke(); ctx.setTransform(1, 0, 0, 1, 0, 0); } } });
  caveFront(1.12);
  post({ bloom: .22 });
}, { tr: 'dissolve' });

// ===== S13 — ayat 17: the sun crosses right → left, day after day; its light never touches them =====
function caveSection(t, dayLen, o = {}) {   // the cave in section: sky and sun through the mouth (right), sleepers in the chamber (left)
  const d = ((t - (o.t0 || 0)) / dayLen) % 1, up = Math.sin(d * Math.PI);
  const sx = lerp(950, -950, d), sy = -40 - up * 230;
  lightAt(...scr(sx * .7, sy, .9), 1000, '#ffcf8a', (.25 + .75 * up) * (o.k ?? 1));
  sky([[0, mixc('#0a1330', '#8fb0d8', up)], [1, mixc('#24305a', '#f0d2a0', up)]], { glow: .6 });
  stars(31, 140, .98, (1 - up) * .8);
  disc(sx, sy, .97, 44, '#ffd27a', clamp(up * 3));
  put(SH.cHills1, 0, 200, .9, { lit: 1 }); put(SH.cHills2, 300, 300, .75, { lit: .8 });
  put(SH.caveDeep, -380, 20, .5, { lit: .35 + .3 * up, s: .95 });
  put(SH.caveFloor, 0, GY + 20, .2, { lit: .2 });
  return { up, d, sx };
}
function sunPatch(sx, up) {   // the patch of sunlight on the floor sweeps the mouth but stops short of the sleepers
  layerT(.2); const px = lerp(700, 180, clamp((950 - sx) / 1900)); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(px, GY + 20, 10, px, GY + 20, 240); g.addColorStop(0, `rgba(255,200,120,${.3 * up})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(px - 260, GY - 220, 520, 480); ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(1, 0, 0, 1, 0, 0);
}
const SLEEP = (i) => [-1000 + i * 190, GY + 18];
scene(37, (t) => {
  const t0 = PT(37);
  CAM.z = lerp(1.0, 1.05, seg(t, t0, PE(38)));
  const day = lerp(5, 1.6, seg(t, PT(38), PE(38)));
  const { up, sx } = caveSection(t, day, { t0 });
  sunPatch(sx, up);
  YOUTH.forEach((_, i) => figure('person', ...SLEEP(i), .2, 250, {}, { lie: true, rim: .7, turn: i % 2 ? -1 : 1, col: '#0b0610', lit: .15 }));
  put(SH.caveSide, 0, 0, .05, { lit: .03 });
  putStrip(SH.ref17, -560, -420, .02, seg(t, t0, t0 + .6) * (1 - seg(t, t0 + 6, t0 + 7)), { lit: .2 });
  post({ bloom: .25 });
}, { tr: 'dissolve' });

// ===== S14 — ayat 18: they are turned; the dog at the threshold; a passer-by flees =====
scene(39, (t) => {
  const t0 = PT(39), turn = WT(39, 'bolakbalikkan'), dogT = WT(41, 'anjing'), flee = WT(42, 'berpaling');
  CAM.x = lerp(-150, 250, eio(seg(t, PT(41) - 1, PT(41) + 2))); CAM.z = 1.02 + .08 * eio(seg(t, PT(41) - 1, PT(41) + 2));
  FOCUS = t > PT(41) - .5 && t < PT(43) ? .1 : null;
  const { up, sx } = caveSection(t, 7, { t0, k: .8 });
  sunPatch(sx, up);
  // each sleeper turns over in its own time (the paper flips on its stick)
  YOUTH.forEach((_, i) => { const c = t > turn - 1.5 ? Math.cos(((t - turn + 1.5) / 6 + i * .17) * Math.PI * 2) * (i % 2 ? -1 : 1) : (i % 2 ? -1 : 1);
    figure('person', ...SLEEP(i), .2, 250, {}, { lie: true, rim: .7, turn: Math.abs(c) < .08 ? Math.sign(c || 1) * .08 : c, col: '#0b0610', lit: .15 }); });
  figure('dog', 300, GY + 18, .12, 110, { t, ear: seg(t, flee - .5, flee) * 3 }, { col: '#0a0608', lit: .15, a: seg(t, dogT - .6, dogT + .4) });
  // a traveller looks in, then turns and runs
  const fA = seg(t, flee - 2.5, flee - 1.5), run = seg(t, flee, flee + 2.5);
  if (fA > 0 && run < 1) figure('person', 700 + run * 700, GY + 30, .1, 250, { pose: run > 0 ? 'walk' : 'stand', ph: walkPh(t, 1.8), lean: run > 0 ? .2 : 0 }, { col: '#080508', lit: .05, f: run > 0 ? 1 : -1, a: fA });
  put(SH.caveSide, 0, 0, .05, { lit: .03 });
  const out = 1 - seg(t, PT(40), PT(40) + 1);
  putStrip(SH.a18, -300, -380, .04, seg(t, WT(39, 'kau') - .2, WT(39, 'tidur', 0, true)) * out);
  putStrip(SH.ref18, -300, -290, .04, seg(t, t0, t0 + .6) * out);
  post({ bloom: .25 });
}, { tr: 'dissolve' });

// ===== S15 — years pass: the far city changes kings; the counter runs =====
scene(44, (t) => {
  const t0 = PT(44), t1 = PE(44) + 1.2, yr = clamp((t - t0) / (t1 - t0));
  CAM.y = 0; CAM.z = 1.0;
  const ang = yr * 60, day = Math.sin(ang) * .5 + .5;
  lightAt(...scr(0, -200, .9), 900, mixc('#9fb4ff', '#ffcf8a', day), .9);
  sky([[0, mixc('#0a1330', '#7a96c8', day)], [1, mixc('#24305a', '#ecc89a', day)]], { glow: .6 });
  disc(Math.cos(ang) * 600, -240 - Math.abs(Math.sin(ang)) * 100, .96, 36, day > .5 ? '#ffd27a' : '#e8ecff', .9);
  put(SH.farHills, 0, 80, .9, { lit: 1 });
  const k = Math.floor(yr * 11.99) % 4;
  put(SH.palace, -60, -10, .7, { glow: .6 * (1 - day), lit: 1, s: 1 + yr * .2 });
  put(SH.banner[k], -10, -290 - yr * 40, .7, { lit: 1, rot: .05 * Math.sin(t * 2) });
  put(SH.city1, 0, 170, .55, { glow: .8 * (1 - day), lit: 1 });
  put(SH.gCity, 0, 300, .45, { glow: .6 * (1 - day), lit: .8, a: seg(yr, .4, .8) });
  const yi = Math.min(5, Math.floor(yr * 6)); putStrip(SH.years[yi], 0, -380, .1, 1);
  // the cave in the corner, its sleepers still
  put(SH.miniHills, -700, 250, .2, { lit: .5, s: .6 }); put(SH.miniCave, -700, 270, .15, { glow: .5, lit: .1, s: .6 });
  post({ bloom: .22 });
}, { tr: 'dark', trD: 1.2 });

// ===== S16 — they wake: dawn through the mouth =====
scene(45, (t) => {
  const t0 = PT(45), wake = WT(45, 'bangkitkan'), sit = seg(t, wake, wake + 1.4);
  CAM.z = lerp(1.0, 1.1, eio(seg(t, t0, PE(47)))); CAM.x = -150;
  const dawn = seg(t, t0 - .5, wake + 1);
  lightAt(...scr(600, -60, .9), lerp(500, 1100, dawn), '#ffb878', lerp(.2, 1.1, dawn));
  sky([[0, mixc('#0a1330', '#f0c890', dawn)], [1, mixc('#24305a', '#e9a86a', dawn)]], { glow: .8 });
  disc(760, lerp(60, -110, dawn), .97, 50, '#ffcf7a', dawn);
  put(SH.cHills1, 0, 200, .9, { lit: 1 }); put(SH.cHills2, 300, 300, .75, { lit: .8 });
  put(SH.caveDeep, -380, 20, .5, { lit: .3 + .4 * dawn, s: .95 });
  put(SH.caveFloor, 0, GY + 20, .2, { lit: .25 });
  YOUTH.forEach((_, i) => { const s = seg(sit, i * .1, .6 + i * .1), [x, y] = SLEEP(i);
    if (s < .5) figure('person', x, y, .2, 250, {}, { lie: true, rim: .7, turn: i % 2 ? -1 : 1, col: '#0b0610', lit: .2 });
    else figure('person', x, y + 4, .2, 250, { pose: 'sit', arm: [[-.4 - .4 * Math.sin(t * 1.3 + i), -.9], [-.3, -1]] }, { col: '#0b0610', lit: .3, rim: .6 }); });
  figure('dog', 300, GY + 18, .12, 110, { t, ear: 2 }, { col: '#0a0608', lit: .15 });
  put(SH.caveSide, 0, 0, .05, { lit: .05 });
  putStrip(SH.ref19, -420, -420, .02, seg(t, PT(46), PT(46) + .6) * (1 - seg(t, PT(46) + 6, PT(46) + 7)), { lit: .2 });
  post({ bloom: .25 });
}, { tr: 'dissolve', trD: 1.6 });

// ===== S17 — one goes to the city with silver; the others warn him =====
scene(48, (t) => {
  const t0 = PT(48), go = seg(t, t0 + 1, PE(51) + .5), coin = WT(48, 'perak');
  CAM.x = lerp(-800, 600, eio(go)); CAM.z = 1.02;
  lightAt(...scr(CAM.x * .3 + 200, -220, .9), 1000, '#ffe0a8', 1);
  sky([[0, '#f6e2b0'], [1, '#e9c48a']], { glow: .4 });
  disc(CAM.x * .3 + 500, -260, .97, 48, '#ffe3a0', .9);
  put(SH.gHills, 200, 140, .88, { lit: 1 });
  put(SH.gCity, 1500, 240, .6, { glow: .3, lit: .8, a: seg(t, PT(51) - 2, PT(51)) * .6 + .4 });
  put(SH.miniHills, -1300, 200, .5, { lit: .6, s: 1.8 }); put(SH.miniCave, -1300, 250, .5, { glow: .3, lit: .2, s: 1.6 });
  const wx = lerp(-1100, 1100, eio(go));
  figure('person', wx, 370, .15, 250, { pose: go > 0 && go < 1 ? 'walk' : 'stand', ph: walkPh(t), arm: [[-1.0, -.6], [0, .2]] }, { col: '#1e1a0c', lit: .2 });
  const ca = seg(t, coin - .3, coin + .4);
  put(SH.coin, wx + 26, 370 - 172, .15, { s: .3, glow: ca, a: ca, lit: .6, sh: .4 });
  put(SH.gFront, 0, 470, .08, { lit: .05 });
  post({ bloom: .22 });
}, { tr: 'curtain', trD: 1.4 });

// ===== S18 — the changed city: strange faces, new buildings, an old coin =====
scene(52, (t) => {
  const t0 = PT(52), hand = WT(52, 'hulurkan'), stun = WT(52, 'hairan');
  CAM.x = lerp(-300, 220, eio(seg(t, t0, hand))); CAM.y = 40; CAM.z = lerp(1.0, 1.28, eio(seg(t, hand - 1.5, hand + 1)));
  lightAt(...scr(150, -200, .85), 1000, '#ffe0a8', 1.05);
  sky([[0, LAD.green[0]], [1, '#e3c88e']], { glow: .4 });
  put(SH.gHills, 0, 100, .9, { lit: 1 });
  put(SH.gCity, 0, 200, .65, { glow: .2, lit: .9 });
  put(SH.mosqueFar, -500, 210, .55, { glow: .2, lit: .8 });
  put(SH.banner[3], -500, -100, .55, { lit: 1, rot: .05 * Math.sin(t * 1.4) });
  for (let i = 0; i < 6; i++) figure('person', -800 + i * 170 + 30 * Math.sin(t * .3 + i), 360, .3, 190, { pose: 'walk', ph: walkPh(t + i * .37, .7) }, { col: '#3a4a26', lit: .3, f: i % 2 ? -1 : 1 });
  put(SH.stall, 380, 210, .18, { glow: .25, lit: .3 });
  figure('person', 470, 400, .15, 240, { pose: 'stand', arm: [[-.1, .2], [-1.3 * seg(t, stun - .3, stun + .2), -.3]], lean: -.06 * seg(t, stun, stun + .4) }, { f: -1, col: '#141a0a', lit: .1 });
  const reach = seg(t, hand - .4, hand + .5);
  figure('person', 170, 405, .15, 250, { pose: 'stand', arm: [[-1.45 * reach, -.15], [0, .2]] }, { col: '#0d0b06', lit: .1 });
  if (reach > 0) put(SH.coin, 170 + 70 * reach + 34, 405 - 170, .15, { s: .3, glow: 1, lit: .6, sh: .4 });
  put(SH.gFront, 0, 480, .08, { lit: .05 });
  post({ bloom: .22 });
}, { tr: 'dissolve' });

// ===== S19 — ayat 21, the twist: a silence, then lights rise from the whole earth =====
scene(53, (t) => {
  const t0 = PT(53), tw = WT(54, 'twist'), rise = seg(t, PT(55), PE(55) + 1.5), all = WT(55, 'seluruh');
  CAM.y = lerp(0, -120, eio(rise)); CAM.z = lerp(1.15, .95, eio(seg(t, t0, PE(55))));
  lightAt(...scr(0, -100, .9), lerp(500, 1300, rise), '#ffd890', lerp(.4, 1.1, rise));
  sky([[0, '#02040c'], [1, '#141c38']], { glow: .6 });
  stars(37, 300, .98, .9);
  put(SH.nHills, 0, 260, .8, { lit: 1 });
  // lights rise: first a few (the sleepers), then the whole earth
  layerT(.5); ctx.globalCompositeOperation = 'lighter';
  const nAll = Math.floor(lerp(5, 600, seg(t, all - .5, all + 3)));
  withSeed(41, () => { for (let i = 0; i < nAll; i++) { const x = rnd(-1500, 1500), y0 = rnd(300, 560), sp = rnd(30, 90), st = i < 5 ? PT(55) : all + rnd(-.5, 3);
    const u = Math.max(0, t - st); if (u <= 0) continue; const y = y0 - u * sp, a = clamp(u / .6) * clamp(1 - (y0 - y) / 1400);
    const r = rnd(2, 5); const g = ctx.createRadialGradient(x, y, 0, x, y, r * 5); g.addColorStop(0, `rgba(255,226,160,${a})`); g.addColorStop(1, 'rgba(255,226,160,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10); } });
  ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(1, 0, 0, 1, 0, 0);
  put(SH.nFront, 0, 540, .1, { lit: .05 });
  putStrip(SH.a21, 0, -300, .3, seg(t, WT(53, 'supaya') - .2, WT(53, 'benar', 0, true)) * (1 - seg(t, tw - 1, tw)));
  putStrip(SH.ref21, 0, -200, .28, seg(t, WT(53, 'ayat'), WT(53, 'ayat') + .6) * (1 - seg(t, tw - 1, tw)));
  const sil = seg(t, tw - .6, tw) * (1 - seg(t, PT(55) - .2, PT(55) + .6));
  post({ bloom: .25 + .15 * rise, fade: sil * .7 });
}, { tr: 'dark', trD: 1.4 });

// ===== S20 — ayat 25: 300 suns and 309 moons, from above =====
scene(56, (t) => {
  const t0 = PT(56), s300 = WT(57, 'tiga'), s9 = WT(57, 'sembilan'), sm = WT(58, 'matahari'), bl = WT(58, 'bulan');
  CAM.z = lerp(1.06, 1.0, seg(t, t0, PE(58)));
  lightAt(W / 2, H / 2, 1100, '#ffcf8a', .9);
  sky([[0, '#2a1a0c'], [1, '#140c06']], { glow: .6 });
  // a top-down sheet: two rows of discs fill as the words come
  const nS = Math.floor(lerp(0, 300, seg(t, s300 - .3, s300 + 2.4))), nM = Math.floor(lerp(0, 309, seg(t, bl - .3, bl + 2.4)));
  layerT(.4); for (let i = 0; i < 300; i++) { const x = -900 + (i % 50) * 36, y = -120 + Math.floor(i / 50) * 36; ctx.fillStyle = i < nS ? 'rgba(255,200,110,.95)' : 'rgba(255,200,110,.08)'; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill(); }
  for (let i = 0; i < 309; i++) { const x = -900 + (i % 50) * 36, y = 150 + Math.floor(i / 50) * 36; ctx.fillStyle = i < nM ? 'rgba(220,228,255,.9)' : 'rgba(220,228,255,.07)'; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill();
    if (i >= 300 && i < nM) { ctx.strokeStyle = 'rgba(255,220,150,.9)'; ctx.lineWidth = 3; ctx.stroke(); } }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  putStrip(SH.a25, 0, -360, .2, seg(t, WT(57, 'mereka') - .2, WT(57, 'tahun', 1, true)));
  putStrip(SH.ref25, -560, -460, .15, seg(t, WT(57, 'Ayat'), WT(57, 'Ayat') + .6));
  putStrip(SH.sunL, -620, -190, .2, seg(t, sm - .2, sm + .5));
  putStrip(SH.moonL, -650, 80, .2, seg(t, bl - .2, bl + .5));
  putStrip(SH.n300, 780, -40, .15, seg(t, s300 - .2, s300 + .5));
  putStrip(SH.n309, 780, 230, .15, seg(t, s9, s9 + .5));
  post({ bloom: .22 });
}, { tr: 'dark' });

// ===== S21 — ayat 22: rows of three, five, seven dissolve in mist =====
scene(59, (t) => {
  const t0 = PT(59), rows = ['tiga', 'lima', 'tujuh'].map(w => WT(60, w)), mistK = seg(t, WT(61, 'katakanlah'), WT(61, 'bilangan') + 1);
  CAM.z = lerp(1.0, 1.08, seg(t, t0, PE(62)));
  lightAt(W / 2, H * .4, 1000, '#c8d4e8', .55);
  sky([[0, '#2a3246'], [1, '#10141e']], { glow: .6 });
  put(SH.skyHills1, 0, 240, .9, { lit: .8 });
  rows.forEach((tr, r) => { const a = seg(t, tr - .2, tr + .6) * (1 - mistK * .85), n = [3, 5, 7][r];
    for (let i = 0; i < n; i++) figure('person', -700 + r * 500 + (i - n / 2) * 44, 260 + r * 20, .3, 150, { pose: 'stand' }, { col: '#151a24', lit: .3, a });
    figure('dog', -700 + r * 500 + (n / 2) * 44 + 30, 262 + r * 20, .3, 50, { t }, { col: '#151a24', lit: .3, a });
    putStrip(SH.counts[r], -700 + r * 500, 40, .25, 1, { a }); });
  // mist: soft pale washes drifting
  layerT(.25); for (let i = 0; i < 6; i++) { const x = -1200 + ((t * 30 + i * 420) % 2600), y = 180 + i * 40;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 520); g.addColorStop(0, `rgba(220,226,236,${.2 * mistK})`); g.addColorStop(1, 'rgba(220,226,236,0)'); ctx.fillStyle = g; ctx.fillRect(x - 520, y - 520, 1040, 1040); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  putStrip(SH.a22, 0, -300, .2, seg(t, WT(61, 'katakanlah') - .2, WT(61, 'mereka', 0, true)));
  putStrip(SH.ref22, 0, -200, .18, seg(t, WT(60, 'ayat'), WT(60, 'ayat') + .6));
  post({ bloom: .22 });
}, { tr: 'dissolve', trD: 1.4 });

// ===== S22 — three lessons, three small boxes =====
scene(63, (t) => {
  const t0 = PT(63), L = [PT(64), PT(65), PT(66)];
  const at = t < L[1] - .5 ? 0 : t < L[2] - .5 ? 1 : 2, mv = eio(seg(t, L[1] - 1.2, L[1])) + eio(seg(t, L[2] - 1.2, L[2]));
  CAM.x = lerp(-640, 640, mv / 2) * seg(t, L[0] - 1, L[0]); CAM.z = lerp(1.0, 1.45, seg(t, L[0] - 1, L[0] + .5));
  lightAt(W / 2, H * .42, 900, '#ffcf8a', 1);
  sky([[0, '#140c06'], [1, '#0b0603']], { glow: .2 });
  const xs = [-640, 0, 640];
  xs.forEach((x, i) => {
    const on = seg(t, (i === 0 ? t0 : L[i]) - 1.5, (i === 0 ? t0 : L[i]) - .5) || (i === 0 ? 1 : 0);
    const sp = scr(x, -40, .35); LIGHT = { x: sp[0], y: sp[1], r: 380, col: '#ffcf8a', k: .4 + .8 * on };
    ctx.save(); layerT(.35); ctx.beginPath(); ctx.rect(x - 250, -350, 500, 620); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clip();
    layerT(.36); const bg = ctx.createLinearGradient(0, -350, 0, 270); bg.addColorStop(0, ['#2a1838', '#060a1c', '#f0c890'][i]); bg.addColorStop(1, ['#5a3f6c', '#4e5f8c', '#c07850'][i]); ctx.fillStyle = bg; ctx.fillRect(x - 260, -360, 520, 640);
    ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, -80, 0, x, -80, 380); g.addColorStop(0, `rgba(255,207,138,${.35 * on})`); g.addColorStop(1, 'rgba(255,207,138,0)'); ctx.fillStyle = g; ctx.fillRect(x - 260, -360, 520, 640); ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(1, 0, 0, 1, 0, 0);
    put(SH.lHills[i], x, 60, .35, { lit: 1 });
    if (i === 0) { for (let k = 0; k < 6; k++) figure('person', x - 200 + k * 34 + (k > 2 ? 140 : 0), 230, .34, 120, { pose: 'bow' }, { col: '#1c1024', lit: .2 }); figure('person', x + 20, 236, .33, 150, { pose: 'stand' }, { col: '#0b0610', lit: .3, rim: .9 }); }
    if (i === 1) { const m = seg(t, WT(65, 'gua') - .5, WT(65, 'gua') + 1); put(SH.lHouse, x - 120, 160, .34, { glow: 1 - m, lit: .2, a: 1 - m * .7 }); put(SH.lCave, x + 90, 160, .34, { glow: m, lit: .2 }); }
    if (i === 2) putStrip(SH.les3, x, -60, .34, seg(t, WT(66, 'InsyaAllah') - .2, WT(66, 'InsyaAllah') + .6));
    put(SH.lFront[i], x, 230, .34, { lit: .05 });
    ctx.restore();
    put(SH.panel, x, -40, .3, { lit: 0 });
    putStrip(SH.lesson[i], x, -300, .3, seg(t, (i === 0 ? L[0] : L[i]) - .2, (i === 0 ? L[0] : L[i]) + .5));
  });
  post({ bloom: .22 });
}, { tr: 'dark' });

// ===== S23 — the hadith: ten lights, the strip =====
scene(67, (t) => {
  const t0 = PT(67), ten = WT(67, 'sepuluh'), dj = WT(67, 'Dajjal');
  CAM.z = lerp(1.0, 1.1, seg(t, t0, PE(68)));
  lightAt(W / 2, H * .45, 1000, '#ffcf8a', .9);
  sky([[0, '#1a1008'], [1, '#0b0603']], { glow: .6 });
  for (let i = 0; i < 10; i++) { const a = seg(t, ten + i * .15, ten + i * .15 + .4); disc(-720 + i * 160, 120 + Math.sin(i * .8) * 30, .5, 14, '#ffd890', a, { halo: 7 }); }
  // the dark presses in from the edges, the ten lights hold it back
  const press = seg(t, dj - 1, dj + 1) * (1 - seg(t, PT(68) + 2, PT(68) + 5) * .6);
  ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createRadialGradient(W / 2, H * .55, lerp(1200, 500, press), W / 2, H * .55, lerp(1400, 900, press)); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.85)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  putStrip(SH.hadis, 0, -260, .3, seg(t, WT(67, 'sesiapa') - .2, dj + .6));
  putStrip(SH.refM, 0, -160, .28, seg(t, WT(67, 'Muslim') - .2, WT(67, 'Muslim') + .5));
  put(SH.nFront, 0, 520, .1, { lit: .05 });
  post({ bloom: .3 });
}, { tr: 'dissolve' });

// ===== S24 — the question; the lamp on a table on a Friday night =====
scene(69, (t) => {
  const t0 = PT(69), outT = WT(72, 'Jumaat') - 1.5, out = eio(seg(t, outT, outT + 4));
  // inside the box: the cave mouth, a single figure standing at it
  CAM.z = lerp(1.0, 1.06, seg(t, t0, outT));
  caveBack(.85);
  figure('person', 0, GY, .22, 240, { pose: 'stand' }, { col: '#0b0610', lit: .4, rim: .8 });
  caveFront(1.12);
  putStrip(SH.comment, 0, -360, .1, seg(t, PT(71) - .2, PT(71) + .8) * (1 - seg(t, outT, outT + 1)));
  // pull out: the lamp is a paper box on a table, beside a stand with a closed book
  if (out > 0) {
    const s = lerp(1.0, .5, out);
    xb.setTransform(1, 0, 0, 1, 0, 0); xb.clearRect(0, 0, W, H); xb.drawImage(cv, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0b0705'; ctx.fillRect(0, 0, W, H);
    const bx = lerp(0, -250, out), by = lerp(0, -40, out);
    const sp = ctx.createRadialGradient(W / 2 + bx, H / 2 + by + 200 * s, 10, W / 2 + bx, H / 2 + by + 200 * s, 1100); sp.addColorStop(0, `rgba(255,190,110,${.4 * out})`); sp.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = sp; ctx.fillRect(0, 0, W, H);
    CAM.z = 1; CAM.x = 0; CAM.y = 0; HAND = 0; lightAt(W / 2 + bx, H / 2 + by, 700, '#ffc978', .6);
    put(SH.table, 0, lerp(900, 470, out), 0, { lit: .2, sh: 0 });
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(XB, W / 2 + bx - W * s / 2, H / 2 + by - H * s / 2, W * s, H * s);
    put(SH.lamp, bx, by, 0, { s: s * 2.62, lit: 0, sh: 1.2 });
    put(SH.rehal, lerp(900, 560, out), lerp(500, 250, out), 0, { lit: .1, s: .9 });
    putStrip(SH.jumaat, 0, -440, 0, seg(t, WT(72, 'bacalah') - .2, WT(72, 'bacalah') + 1.2), { lit: .3 });
  }
  const fadeEnd = seg(t, DUR - 2.2, DUR - .3);
  post({ bloom: .25, fade: fadeEnd });
}, { tr: 'dark' });
