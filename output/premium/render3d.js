// usage: node render3d.js <mode> <outdir> <w> <h> <fps> <dur> <envfile> [onlyFrame]
const { chromium } = require('playwright'); const fs = require('fs');
const [mode, out, w, h, fps, dur, envf, only] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('console', m => console.log('page:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(`http://127.0.0.1:8765/${process.env.SCENE||"scene.html"}?mode=${mode}&w=${w}&h=${h}`);
  await p.waitForFunction('window.ready === true', null, { timeout: 120000 });
  const env = fs.readFileSync(envf, 'utf8').trim().split('\n').map(Number);
  const N = Math.round(+fps * +dur);
  const frames = only !== undefined ? [+only] : [...Array(N).keys()];
  fs.mkdirSync(out, { recursive: true });
  for (const i of frames) {
    const data = await p.evaluate(([i, fps, e, dur, mode]) => { window.renderAt(i / fps, e, dur);
      return document.querySelector('canvas').toDataURL(mode === 'mic' ? 'image/png' : 'image/jpeg', 0.95); }, [i, +fps, env[Math.min(i, env.length - 1)] || 0, +dur, mode]);
    fs.writeFileSync(`${out}/f${String(i).padStart(5, '0')}.${mode === 'mic' ? 'png' : 'jpg'}`, Buffer.from(data.split(',')[1], 'base64'));
    if (i % 150 === 0) console.log('frame', i);
  }
  await b.close();
})();
