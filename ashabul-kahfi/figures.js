// ---------- jointed paper silhouettes (no faces) ----------
// Each figure is drawn into a small scratch sheet in one flat colour, given the paper finish (warm rim on top edges,
// dark band on bottom edges, grain), then laid into the box with a soft cast shadow. Limbs only rotate.
const FIG = mk(900, 900), fx = FIG.getContext('2d');
const FIGB = mk(900, 900), fb = FIGB.getContext('2d');
function limb(g, x, y, a1, l1, a2, l2, wd) {   // two-bone limb from (x,y); angles in radians from straight down
  const x1 = x + Math.sin(a1) * l1, y1 = y + Math.cos(a1) * l1, x2 = x1 + Math.sin(a1 + a2) * l2, y2 = y1 + Math.cos(a1 + a2) * l2;
  g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  return [x2, y2];
}
// person, facing +x, feet at (0,0), height h. P: pose, ph (walk phase), arm, lean, cloth (headwrap tail)
function drawPerson(g, h, P) {
  const pose = P.pose || 'stand', ph = P.ph || 0;
  const s = h / 100;   // design units: 100 = standing height
  g.save(); g.scale(s, s);
  const wk = pose === 'walk' ? 1 : 0, sw = Math.sin(ph * Math.PI * 2);
  let hipY = -46, lean = (P.lean || 0) + wk * .05, bob = wk * Math.abs(Math.cos(ph * Math.PI * 2)) * -1.2;
  if (pose === 'kneel' || pose === 'raise') hipY = -17;
  if (pose === 'sit') hipY = -16;
  g.translate(0, bob);
  // legs / feet
  if (pose === 'walk' || pose === 'stand') {
    const a = wk * sw * .38; g.lineWidth = 6.5; g.lineCap = 'round';
    limb(g, 2, -40, -a, 22, Math.max(0, a) * .6, 18, 6.2); limb(g, -1, -40, a, 22, Math.max(0, -a) * .6, 18, 6.2);
    g.beginPath(); g.ellipse(2 + Math.sin(-a) * 40 + 3, -1.5, 5, 2.4, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(-1 + Math.sin(a) * 40 + 3, -1.5, 5, 2.4, 0, 0, 7); g.fill();
  }
  if (pose === 'kneel' || pose === 'raise') { g.beginPath(); g.moveTo(-14, 0); g.lineTo(16, 0); g.quadraticCurveTo(18, -8, 6, -12); g.lineTo(-12, -14); g.quadraticCurveTo(-18, -6, -14, 0); g.fill(); }
  if (pose === 'sit') { g.beginPath(); g.moveTo(-12, 0); g.lineTo(28, 0); g.quadraticCurveTo(32, -6, 26, -10); g.lineTo(-10, -16); g.quadraticCurveTo(-16, -6, -12, 0); g.fill(); }
  // skirt (hip → hem) rotated by the lean only; the upper body bends at the hip (bow)
  g.save(); g.translate(0, hipY); g.rotate(lean);
  const hemY = pose === 'walk' || pose === 'stand' || pose === 'bow' ? 44 : 14, flare = pose === 'kneel' || pose === 'raise' || pose === 'sit' ? 11 : 7;
  const hs = wk * sw * 2.5;
  g.beginPath(); g.moveTo(-7, -2); g.quadraticCurveTo(-9, hemY * .5, -8 - flare + hs, hemY); g.lineTo(9 + flare + hs, hemY - 1); g.quadraticCurveTo(9, hemY * .5, 7, -2); g.closePath(); g.fill();
  g.rotate(pose === 'bow' ? 1.15 : 0);
  g.beginPath(); g.moveTo(-7.5, 2); g.quadraticCurveTo(-8.5, -16, -6.5, -31); g.quadraticCurveTo(1, -35, 8, -31); g.quadraticCurveTo(9.5, -16, 7.5, 2); g.closePath(); g.fill();
  g.beginPath(); g.rect(-3, -36, 7, 6); g.fill();   // neck
  const hx = 1.5, hy = -42;
  g.beginPath(); g.ellipse(hx, hy, 6.6, 7.6, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(hx - 7.6, hy - 1); g.quadraticCurveTo(hx - 2, hy - 12.5, hx + 7.4, hy - 4); g.quadraticCurveTo(hx + 1, hy - 4.5, hx - 7.6, hy - 1); g.fill();
  const tail = P.cloth ?? 0; g.beginPath(); g.moveTo(hx - 5, hy - 3); g.quadraticCurveTo(hx - 12 - wk * 2, hy + 6 + tail * 3, hx - 10 - wk * 3 - tail * 2, hy + 16); g.lineTo(hx - 5, hy + 7); g.fill();
  // arms (wide sleeves)
  const sh = [3, -29];
  let A = P.arm || null;
  if (!A) {
    if (pose === 'walk') A = [[-sw * .5, .25], [sw * .5, .25]];
    else if (pose === 'raise') A = [[-1.1, -1.4], [-1.25, -1.3]];
    else if (pose === 'bow') A = [[.2, .1], [.15, .1]];
    else if (pose === 'kneel' || pose === 'sit') A = [[-.5, -1.0], [-.35, -1.1]];
    else A = [[-.12, .15], [.1, .2]];
  }
  limb(g, sh[0] - 2, sh[1], -A[0][0], 15, -A[0][1], 14, 5.6);
  limb(g, sh[0] + 1, sh[1], -A[1][0], 15, -A[1][1], 14, 5.6);
  g.restore(); g.restore();
}
function drawDog(g, h, P) {    // lying at the threshold, forelegs stretched out (ayat 18)
  const s = h / 30; g.save(); g.scale(s, s);
  const br = 1 + .03 * Math.sin((P.t || 0) * 1.6);
  g.beginPath(); g.ellipse(-6, -8, 20, 8 * br, 0, 0, 7); g.fill();                                  // body
  g.beginPath(); g.moveTo(8, -12); g.quadraticCurveTo(14, -22, 18, -24); g.lineTo(22, -18); g.quadraticCurveTo(16, -12, 12, -6); g.fill();  // neck
  g.beginPath(); g.ellipse(21, -24, 6, 4.4, -.2, 0, 7); g.fill();                                   // head
  g.beginPath(); g.moveTo(25, -25); g.lineTo(33, -23); g.lineTo(32, -20.5); g.lineTo(25, -21); g.fill(); // muzzle
  g.beginPath(); g.moveTo(17, -27); g.lineTo(16 - (P.ear || 0), -34); g.lineTo(21, -28); g.fill();      // ear
  g.lineCap = 'round'; g.lineWidth = 3.6; g.beginPath(); g.moveTo(8, -4); g.lineTo(34, -1.5); g.stroke(); g.beginPath(); g.moveTo(4, -3); g.lineTo(30, 0); g.stroke(); // forelegs
  g.beginPath(); g.ellipse(-20, -3, 9, 4, 0, 0, 7); g.fill();                                       // haunch
  g.lineWidth = 2.6; g.beginPath(); g.moveTo(-25, -9); g.quadraticCurveTo(-36, -16, -31 + Math.sin((P.t || 0) * .9), -24); g.stroke(); // tail
  g.restore();
}
function drawCamel(g, h, P) {   // camel with a seated rider, walking (phase ph)
  const s = h / 100, ph = P.ph || 0; g.save(); g.scale(s, s);
  const sw = Math.sin(ph * Math.PI * 2), sw2 = Math.sin(ph * Math.PI * 2 + Math.PI);
  g.lineCap = 'round';
  const leg = (x, a) => { g.lineWidth = 7; g.beginPath(); g.moveTo(x, -52); g.lineTo(x + Math.sin(a) * 26, -26); g.lineTo(x + Math.sin(a) * 30 + (a > 0 ? 4 : 0), -1); g.stroke(); };
  leg(-24, sw * .3); leg(-18, sw2 * .3); leg(22, sw2 * .3); leg(28, sw * .3);
  g.beginPath(); g.moveTo(-34, -56); g.quadraticCurveTo(-30, -74, -12, -70); g.quadraticCurveTo(-2, -98, 14, -70); g.quadraticCurveTo(30, -70, 36, -58);
  g.quadraticCurveTo(10, -44, -34, -56); g.fill();
  g.lineWidth = 8; g.beginPath(); g.moveTo(32, -62); g.quadraticCurveTo(46, -64, 48, -84); g.stroke();
  g.beginPath(); g.ellipse(53, -86, 9, 5, .2, 0, 7); g.fill();
  g.lineWidth = 2.5; g.beginPath(); g.moveTo(-34, -58); g.quadraticCurveTo(-40, -50, -38, -42); g.stroke();
  // rider (seated, headwrap)
  g.save(); g.translate(-2, -78); drawPerson(g, 60, { pose: 'sit', lean: -.05, arm: [[-.9, -.9], [-.7, -1.0]], cloth: .5 }); g.restore();
  g.restore();
}
// lay a figure into the box. kind: 'person' | 'dog' | 'camel'. o: { col, f (facing), rot, flipY, a, sh, lit }
function figure(kind, x, y, d, h, P, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return;
  const z = layerT(d), M = ctx.getTransform();
  const sc = M.a, size = Math.ceil(h * sc * 1.9 + 40);
  const N = Math.min(900, size);
  fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, N, N);
  fx.translate(N / 2, N * .78); fx.scale(sc * (o.f ?? 1), sc);
  if (o.lie) { fx.translate(0, -h * .09); fx.scale(1, o.turn ?? 1); fx.translate(h * .5, h * .02); fx.rotate(-Math.PI / 2); }   // lying on the side; turn −1…1 flips the sheet on its stick
  else if (o.rot) fx.rotate(o.rot);
  fx.fillStyle = o.col || '#120a06'; fx.strokeStyle = o.col || '#120a06';
  if (kind === 'person') drawPerson(fx, h, P); else if (kind === 'dog') drawDog(fx, h, P); else drawCamel(fx, h, P);
  // finish: rim on top edges, dark band below
  fx.setTransform(1, 0, 0, 1, 0, 0);
  fb.clearRect(0, 0, N, N); fb.globalCompositeOperation = 'source-over'; fb.drawImage(FIG, 0, 0); fb.globalCompositeOperation = 'source-in'; fb.fillStyle = o.rimCol || '#ffd9a0'; fb.fillRect(0, 0, N, N);
  fb.globalCompositeOperation = 'destination-out'; fb.drawImage(FIG, 0, 2.5);
  fx.save(); fx.globalCompositeOperation = 'source-atop'; fx.globalAlpha = o.rim ?? .45; fx.drawImage(FIGB, 0, 0); fx.restore();
  const lit = (o.lit ?? .25) * LIGHT.k;
  if (lit > .01) {   // a touch of light through the paper, strongest near the light point
    const px = M.e + M.a * x, py = M.f + M.d * y;
    fx.save(); fx.globalCompositeOperation = 'source-atop';
    const gr = fx.createRadialGradient(LIGHT.x - px + N / 2, LIGHT.y - py + N * .78, 0, LIGHT.x - px + N / 2, LIGHT.y - py + N * .78, LIGHT.r);
    gr.addColorStop(0, rgba(LIGHT.col, clamp(lit))); gr.addColorStop(1, rgba(LIGHT.col, 0)); fx.fillStyle = gr; fx.fillRect(0, 0, N, N); fx.restore();
  }
  ctx.save(); ctx.setTransform(M); ctx.translate(x, y); ctx.scale(1 / sc, 1 / sc);
  ctx.globalAlpha = a;
  if (o.sh !== 0) { ctx.shadowColor = `rgba(8,4,2,${.55 * a})`; ctx.shadowBlur = 12; ctx.shadowOffsetX = SHADOW.dx * (o.sh ?? 1); ctx.shadowOffsetY = SHADOW.dy * (o.sh ?? 1); }
  ctx.drawImage(FIG, 0, 0, N, N, -N / 2, -N * .78, N, N);
  ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0);
}
