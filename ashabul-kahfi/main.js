// ---------- the frame ----------
const SCN_ST = () => SCN.map((s, i) => i === 0 ? 0 : (s.at !== undefined ? s.at() : PT(s.p) - s.lead));
let STS = null;
function sceneAt(t) { let k = 0; for (let i = 0; i < STS.length; i++) if (t >= STS[i]) k = i; return k; }
const PREV = mk(W, H), pv = PREV.getContext('2d');
function reset() { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
function drawScene(k, t) { reset(); CAM.x = 0; CAM.y = 0; CAM.z = 1; CAM.rot = 0; HAND = .5; FOCUS = null; SHADOW = { dx: 0, dy: 14 }; SCN[k].draw(t); }
function curtain(q) {   // two dark paper halves meet in the middle (near plane)
  const x = lerp(1500, 480, q); CAM.x = 0; CAM.y = 0; CAM.z = 1; HAND = 0; lightAt(W / 2, H / 2, 900, '#ffcf8a', .4);
  put(SH.curtL, -x, 0, 0, { lit: .1 }); put(SH.curtR, x, 0, 0, { lit: .1 });
}
function render(t) {
  T_NOW = t; if (!STS) STS = SCN_ST();
  if (Q.get('sheet')) { reset(); return modelSheet(); }
  const k = Q.get('s') !== null ? +Q.get('s') : sceneAt(t);
  const s = SCN[k], h = s.trD / 2, st = STS[k];
  // the transition into scene k is centred on its start; the one into k+1 may already have begun
  let kk = k, p = 1;
  if (k + 1 < SCN.length && t >= STS[k + 1] - SCN[k + 1].trD / 2) { kk = k + 1; p = (t - (STS[k + 1] - SCN[k + 1].trD / 2)) / SCN[k + 1].trD; }
  else if (k > 0 && t < st + h) { kk = k; p = (t - (st - h)) / s.trD; }
  if (p < 1 && kk > 0) {
    const tr = SCN[kk].tr, a = kk - 1, b = kk;
    if (tr === 'dissolve') { drawScene(a, t); pv.clearRect(0, 0, W, H); pv.drawImage(cv, 0, 0); drawScene(b, t); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - ss(clamp(p)); ctx.drawImage(PREV, 0, 0); ctx.globalAlpha = 1; }
    else if (tr === 'dark') { if (p < .5) { drawScene(a, t); post({ bloom: 0, vig: 0, fade: ss(p * 2) }); } else { drawScene(b, t); post({ bloom: 0, vig: 0, fade: ss((1 - p) * 2) }); } }
    else if (tr === 'curtain') { if (p < .5) { drawScene(a, t); curtain(ss(p * 2)); } else { drawScene(b, t); curtain(ss((1 - p) * 2)); } }
    else drawScene(b, t);
  } else drawScene(k, t);
  subtitles(t, SUBHIDE);
}
let SUBHIDE = null;
window.render = render;
function modelSheet() {
  CAM.x = 0; CAM.y = 0; CAM.z = 1; HAND = 0; FOCUS = null; lightAt(W / 2, H / 2, 1200, '#ffcf8a', 1);
  sky([[0, '#e9d3a8'], [1, '#c99a68']], { glow: .6 });
  const poses = ['stand', 'walk', 'bow', 'kneel', 'raise', 'sit'];
  poses.forEach((p, i) => figure('person', -800 + i * 260, 0, 0, 300, { pose: p, ph: .25 }, { col: '#1a0f08' }));
  figure('person', -650, 380, 0, 300, { pose: 'stand' }, { lie: true, turn: 1, col: '#1a0f08' });
  figure('person', -150, 380, 0, 300, { pose: 'stand' }, { lie: true, turn: -1, col: '#1a0f08' });
  figure('dog', 300, 380, 0, 120, {}, { col: '#1a0f08' });
  figure('camel', 650, 400, 0, 300, { ph: .3 }, { col: '#1a0f08' });
  post({ bloom: .1 });
}

// ---------- boot ----------
(async () => {
  await Promise.all(['600 64px "Cormorant Garamond"', '500 42px "Cormorant Garamond"', 'italic 500 42px "Cormorant Garamond"', '700 64px Amiri', '400 40px Amiri'].map(f => document.fonts.load(f)));
  buildTextures(); PULP_PAT = ctx.createPattern(PULP, 'repeat');
  build();
  if (typeof buildEvents === 'function') buildEvents();
  window.READY = true;
})();
