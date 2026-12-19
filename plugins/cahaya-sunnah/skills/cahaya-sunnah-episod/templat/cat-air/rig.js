// ---------- character rig: a person painted in brush strokes, posed per frame ----------
// Design units: standing height 600, feet at (0,0), y down, facing +x. Drawn with ctx scaled by f*h/600.
const C = {
  SKIN: '#cf9a74', SKIN2: '#a8704f', HAIR: '#2e2622',
  A1: '#8fb8da', A2: '#5b8ab4', TROUS: '#dcd8cc', TROUS2: '#a9a397', SLIP: '#4f86c0',
  G1: '#b3b4b1', G2: '#7e8081', SAR: '#3f6a4a', SAR2: '#27452f', KOP: '#f6f3ea', KOP2: '#b5ae9f',
  PHONE: '#1f2a33', PBLUE: '#7fb6e8', WOOD: '#a77a4c', BRISTLE: '#e0b437', BROOM: '#9a7448',
};
const CHAR = {
  aiman: { body: C.A1, body2: C.A2, leg: C.TROUS, leg2: C.TROUS2, sleeve: 1, sarong: 0, hat: 0, beard: 0, child: 1 },
  hamid: { body: C.G1, body2: C.G2, leg: C.SAR, leg2: C.SAR2, sleeve: .55, sarong: 1, hat: 1, beard: 1, child: 0 },
};
const V = (x, y) => [x, y];
const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
const rotv = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
const lerpv = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

// two-bone IK: shoulder s, target t, lengths a,b; bend +1/-1 picks the elbow side
function ik(s, t, a, b, bend) {
  let dx = t[0] - s[0], dy = t[1] - s[1], d = Math.hypot(dx, dy);
  const dm = (a + b) * .995; if (d > dm) { dx *= dm / d; dy *= dm / d; d = dm; }
  d = Math.max(d, Math.abs(a - b) + 1);
  const base = Math.atan2(dy, dx), ang = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const e = [s[0] + Math.cos(base + bend * ang) * a, s[1] + Math.sin(base + bend * ang) * a];
  return [e, [s[0] + dx, s[1] + dy]];
}
// wobbly filled blob (a wash) for heads, hands, washes
function blob(c, cx, cy, rx, ry, col, a, seed, passes = 3) {
  withSeed(seed, () => {
    for (let p = 0; p < passes; p++) {
      c.beginPath();
      for (let i = 0; i <= 28; i++) { const t = i / 28 * Math.PI * 2, j = 1 + rnd(-.05, .05); const x = cx + Math.cos(t) * rx * j, y = cy + Math.sin(t) * ry * j; i ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.closePath(); c.fillStyle = rgba(col, a / passes * 1.6); c.fill();
    }
  });
}
function S(c, pts, w, col, seed, o = {}) { const s = withSeed(seed, () => mk(pts, w, col, o)); drawS(c, s, o.p ?? 1, null, o.am ?? 1); return s; }
const line2 = (a, b, n = 6, bend = 0) => qcurve(a[0], a[1], b[0], b[1], bend, n);

// pose: {x,y,h,f, kneel, lean, walk, look:{turn,tilt}, face:{smile,mouth,blink,brow}, armF:{t:[u,v],bend}, armB:{...}, prop:'phone'|'brush'|'broom'|null, propB, glow, back}
function joints(P) {
  const k = P.kneel || 0, lean = P.lean || 0, wk = P.walk || 0, bob = wk ? Math.abs(Math.sin(wk)) * 6 : 0;
  const hipS = V(0, -300 + bob), hipK = V(-60, -150);
  const H = lerpv(hipS, hipK, k);
  // legs: front (f) and back (b)
  const swing = wk ? Math.sin(wk) * 42 : 0;
  const kneeS_f = V(6 + swing * .5, -152), footS_f = V(14 + swing, 0), kneeS_b = V(-6 - swing * .5, -152), footS_b = V(-14 - swing, 0);
  const kneeK_f = V(60, -14), footK_f = V(-110, -6), kneeK_b = V(34, -12), footK_b = V(-128, -4);
  const legs = { kf: lerpv(kneeS_f, kneeK_f, k), ff: lerpv(footS_f, footK_f, k), kb: lerpv(kneeS_b, kneeK_b, k), fb: lerpv(footS_b, footK_b, k) };
  const up = rotv(V(0, -195), lean), N = add2(H, up);
  const Sh = add2(N, rotv(V(0, 16), lean));
  const tilt = (P.look && P.look.tilt) || 0;
  const Hd = add2(N, rotv(V(8, -74), lean * .55 + tilt));
  return { H, N, Sh, Hd, legs, lean };
}
function arm(J, A, P) {
  const s = add2(J.Sh, rotv(V(A.side || 0, 0), J.lean));
  const t = A.t || add2(s, V(10, 200));
  return ik(s, t, 112, 106, A.bend ?? 1).concat([s]);
}
function drawArm(c, P, ch, A, J, seed, sleeveCol, dark) {
  const [e, h, s] = arm(J, A, P);
  const skinC = dark ? C.SKIN2 : C.SKIN;
  S(c, line2(s, e, 6), 40, sleeveCol, seed, { prof: 'even', nb: 4, rough: .12, a: .9 });
  const sl = ch.sleeve;                               // how much of the forearm is sleeve
  const m = lerpv(e, h, sl);
  if (sl > .05) S(c, line2(e, m, 6), 36, sleeveCol, seed + 1, { prof: 'even', nb: 3, rough: .12, a: .9 });
  if (sl < .98) S(c, line2(m, h, 6), 26, skinC, seed + 2, { prof: 'even', nb: 0, rough: .15, a: .85 });
  blob(c, h[0], h[1], 17, 15, skinC, .9, seed + 3, 2);
  return h;
}
function drawProp(c, kind, hand, J, P, seed) {
  if (!kind) return;
  if (kind === 'phone') {
    c.save(); c.translate(hand[0], hand[1] - 8); c.rotate(P.phoneRot ?? -.15);
    if (P.glow > 0) { const g = c.createRadialGradient(0, 0, 4, 0, 0, 130); g.addColorStop(0, rgba(C.PBLUE, .55 * P.glow)); g.addColorStop(1, rgba(C.PBLUE, 0)); c.fillStyle = g; c.fillRect(-140, -140, 280, 280); }
    c.fillStyle = rgba(C.PHONE, .92); c.beginPath(); c.roundRect(-20, -38, 40, 74, 7); c.fill();
    c.fillStyle = rgba('#7cc4f0', .8); c.beginPath(); c.roundRect(-16, -33, 32, 62, 4); c.fill();
    c.strokeStyle = rgba(C.PBLUE, .9); c.lineWidth = 4; c.beginPath(); c.roundRect(-22, -40, 44, 78, 8); c.stroke();
    c.restore();
  } else if (kind === 'brush') {
    const d = P.brushDir ?? 0;
    c.save(); c.translate(hand[0], hand[1]); c.rotate(d);
    S(c, qcurve(-10, 0, 46, 0, 0, 4), 14, C.WOOD, seed, { prof: 'even', nb: 2, a: .95 });
    S(c, qcurve(-6, 13, 46, 13, 0, 4), 12, C.BRISTLE, seed + 1, { prof: 'even', nb: 3, a: .95 });
    c.restore();
  } else if (kind === 'broom') {
    const top = add2(hand, V(-30, -70)), bot = add2(hand, V(60 + (P.sweep || 0), 300 - hand[1] - 300));
    const floor = V(bot[0], -4);
    S(c, line2(top, floor, 8), 11, C.BROOM, seed, { prof: 'even', nb: 2, a: .95 });
    for (let i = 0; i < 9; i++) S(c, line2(add2(floor, V(-6, -40)), add2(floor, V(-40 + i * 10, 6)), 4), 6, '#8a6a3c', seed + 2 + i, { prof: 'tip', nb: 0, a: .8 });
  }
}
function drawHead(c, P, ch, J, seed) {
  const [hx, hy] = J.Hd, r = ch.child ? 68 : 64, look = P.look || {}, F = P.face || {}, turn = look.turn ?? .7, back = P.back;
  // neck
  S(c, line2(J.N, V(J.Hd[0] - 4, J.Hd[1] + 30), 4), 30, C.SKIN, seed, { prof: 'even', nb: 0, a: .85 });
  blob(c, hx, hy, r * .93, r, back ? C.SKIN2 : C.SKIN, .92, seed + 1, 3);
  if (!back) blob(c, hx + r * (.1 + turn * .25), hy + r * .32, r * .22, r * .16, '#d9837a', .22, seed + 9, 2);   // cheek
  blob(c, hx - r * (.55 + .25 * turn), hy + 6, 9, 13, C.SKIN2, .75, seed + 2, 2);                // ear
  if (ch.hat) {         // white knitted kopiah: a dome on the crown
    c.save(); c.translate(hx, hy); c.rotate(((look.tilt) || 0) + (P.lean || 0) * .55);
    withSeed(seed + 3, () => { c.beginPath(); c.moveTo(-r * 1.0, -r * .32); c.bezierCurveTo(-r * .95, -r * 1.22, r * .95, -r * 1.22, r * 1.0, -r * .32); c.quadraticCurveTo(0, -r * .22, -r * 1.0, -r * .32); c.fillStyle = rgba(C.KOP, .97); c.fill(); });
    S(c, qcurve(-r * 1.0, -r * .32, r * 1.0, -r * .32, 6, 10), 5, C.KOP2, seed + 4, { prof: 'even', nb: 0, a: .85 });
    withSeed(seed + 5, () => { for (let i = 0; i < 26; i++) { const x = rnd(-r * .8, r * .8), y = rnd(-r * .95, -r * .45); c.fillStyle = rgba(C.KOP2, .35); c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill(); } });
    c.restore();
  } else {               // short black hair with a side part
    c.save(); c.translate(hx, hy); c.rotate(((look.tilt) || 0) + (P.lean || 0) * .55);
    withSeed(seed + 3, () => { c.beginPath(); c.moveTo(-r * 1.0, -r * .05); c.bezierCurveTo(-r * 1.1, -r * 1.25, r * 1.0, -r * 1.3, r * .98, -r * .3); c.quadraticCurveTo(r * .3, -r * .62, -r * .35, -r * .5); c.quadraticCurveTo(-r * .75, -r * .4, -r * 1.0, -r * .05); c.fillStyle = rgba(C.HAIR, .9); c.fill(); });
    for (let i = 0; i < 4; i++) S(c, qcurve(-r * .6 + i * 18, -r * .9, -r * .2 + i * 26, -r * .5, -6, 6), 5, '#4a3d34', seed + 6 + i, { prof: 'tip', nb: 0, a: .7 });
    c.restore();
  }
  if (back) return;
  // face, in head space: features shift with turn (0 = profile-ish, 1 = three-quarter)
  c.save(); c.translate(hx, hy); c.rotate(((look.tilt) || 0) + (P.lean || 0) * .55);
  const ex = 16 + turn * 8, eSp = 18 + turn * 14, ey = -2 + (look.up || 0) * -6, blink = F.blink || 0;
  for (const [i, x] of [[0, ex], [1, ex + eSp]]) {
    if (i === 0 && turn < .25) continue;
    if (blink > .5) { c.strokeStyle = rgba(INK, .85); c.lineWidth = 3; c.beginPath(); c.moveTo(x - 6, ey + 1); c.quadraticCurveTo(x, ey + 4, x + 6, ey + 1); c.stroke(); }
    else { c.fillStyle = rgba(INK, .9); c.beginPath(); c.ellipse(x + (look.dx || 0) * 3, ey, 5, 6.6 * (1 - blink * .8), 0, 0, 7); c.fill(); }
    // brow: brow>0 raised/happy, brow<0 worried/thoughtful (inner end up)
    const b = F.brow || 0, inner = i === 0 ? 1 : -1;
    c.strokeStyle = rgba(INK2, .75); c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - 6, ey - 14 - b * 3); c.lineTo(x + 6, ey - 14 - b * 3 + (b < 0 ? inner * b * 5 : -b * 1.5)); c.stroke();
  }
  // nose
  c.strokeStyle = rgba(C.SKIN2, .9); c.lineWidth = 3; c.beginPath(); c.moveTo(ex + eSp + 10, ey + 6); c.quadraticCurveTo(ex + eSp + 17, ey + 18, ex + eSp + 8, ey + 20); c.stroke();
  // mouth: smile curve + open
  const mx = ex + eSp * .5 + 6, my = 32, sm = F.smile ?? .3, op = clamp(F.mouth || 0);
  if (op > .08) { c.fillStyle = rgba('#5a2a24', .85); c.beginPath(); c.ellipse(mx, my + 2, 6 + op * 3, 2 + op * 6, 0, 0, 7); c.fill(); }
  c.strokeStyle = rgba('#7a3e33', .85); c.lineWidth = 3;
  c.beginPath(); c.moveTo(mx - 12, my - sm * 3); c.quadraticCurveTo(mx, my + sm * 9, mx + 12, my - sm * 3); c.stroke();
  if (ch.beard) {
    c.save(); c.beginPath(); c.ellipse(0, 0, r * 1.02, r * 1.05, 0, 0, 7); c.clip();
    blob(c, r * .22, r * .72, r * .78, r * .42, C.HAIR, .62, seed + 20, 3);
    c.restore();
    c.fillStyle = rgba(C.SKIN, .9); c.beginPath(); c.ellipse(mx, my + 3, 13, 7, 0, 0, 7); c.fill();
    S(c, qcurve(mx - 15, my - 7, mx + 15, my - 7, -3, 6), 5, C.HAIR, seed + 30, { prof: 'even', nb: 0, a: .8 });
    c.strokeStyle = rgba('#7a3e33', .85); c.lineWidth = 3; c.beginPath(); c.moveTo(mx - 10, my - sm * 3); c.quadraticCurveTo(mx, my + sm * 8, mx + 10, my - sm * 3); c.stroke();
  }
  c.restore();
}
function person(c, P) {
  const ch = CHAR[P.who], sc = P.h / 600, seed = P.who === 'aiman' ? 100 : 300;
  c.save(); c.translate(P.x, P.y); c.scale(P.f * sc, sc);
  const J = joints(P);
  // ground shadow
  blob(c, -20, 0, 130 + (P.kneel || 0) * 60, 12, '#8a7f6e', .18, seed + 90, 2);
  // back arm
  const hb = P.armB ? drawArm(c, P, ch, P.armB, J, seed + 10, ch.body2, 1) : null;
  if (hb) drawProp(c, P.propB, hb, J, P, seed + 80);
  // legs
  const L = J.legs;
  const legW = ch.sarong ? 54 : 44;
  S(c, qctrl(J.H[0] - 8, J.H[1], L.kb[0] - 8, L.kb[1], L.fb[0], L.fb[1], 8), legW, ch.leg2, seed + 20, { prof: 'even', nb: 4, a: .9, rough: .1 });
  S(c, qctrl(J.H[0] + 6, J.H[1], L.kf[0], L.kf[1], L.ff[0], L.ff[1], 8), legW, ch.leg, seed + 21, { prof: 'even', nb: 4, a: .92, rough: .1 });
  if (ch.sarong) {       // sarong body: hip to knees, with a faint check
    const kneeM = lerpv(L.kf, L.kb, .5);
    S(c, line2(add2(J.H, V(0, -50)), add2(kneeM, V(0, P.kneel ? -10 : 20)), 6), 112, ch.leg, seed + 22, { prof: 'even', nb: 6, a: .9, rough: .08 });
    for (let i = 0; i < 4; i++) { const a = lerpv(add2(J.H, V(-50, -30)), add2(kneeM, V(-50, 0)), i / 4), b = add2(a, V(110, 0)); S(c, line2(a, b, 4), 3, ch.leg2, seed + 23 + i, { prof: 'even', nb: 0, a: .6 }); }
  }
  // feet / slippers
  for (const [ft, sd] of [[L.fb, 30], [L.ff, 31]]) blob(c, ft[0] + 16, ft[1] - 6, 26, 9, ch.child ? C.SLIP : '#6b5a48', .85, seed + sd, 2);
  // torso (baju Melayu), hem below the hip
  const hem = add2(J.H, rotv(V(0, ch.sarong ? 10 : 70), J.lean));
  S(c, line2(hem, J.N, 6, 0), 122, ch.body, seed + 40, { prof: 'even', nb: 7, a: .88, rough: .08 });
  S(c, line2(add2(hem, rotv(V(-46, 0), J.lean)), add2(J.N, rotv(V(-38, 6), J.lean)), 6), 26, ch.body2, seed + 41, { prof: 'even', nb: 3, a: .55 });
  // cekak musang collar + buttons
  S(c, line2(add2(J.N, rotv(V(-22, 0), J.lean)), add2(J.N, rotv(V(22, 0), J.lean)), 4), 12, ch.body2, seed + 42, { prof: 'even', nb: 0, a: .8 });
  for (let i = 0; i < 3; i++) { const b = add2(J.N, rotv(V(10, 22 + i * 22), J.lean)); c.fillStyle = rgba('#c99a3a', .9); c.beginPath(); c.arc(b[0], b[1], 3.2, 0, 7); c.fill(); }
  drawHead(c, P, ch, J, seed + 50);
  // front arm on top
  const hf = P.armF ? drawArm(c, P, ch, P.armF, J, seed + 60, ch.body, 0) : null;
  if (hf) drawProp(c, P.prop, hf, J, P, seed + 70);
  c.restore();
  return { J, sc };
}
// world position of a rig point (local design units) for a pose
function rigToWorld(P, u, v) { const sc = P.h / 600; return [P.x + P.f * sc * u, P.y + sc * v]; }
function worldToRig(P, wx, wy) { const sc = P.h / 600; return [(wx - P.x) / (P.f * sc), (wy - P.y) / sc]; }
