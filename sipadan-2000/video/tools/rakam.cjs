// Render gambar: node tools/rakam.cjs [fps=30] [pekerja=3]  -> out/gambar.mp4 (1920x1080, tanpa audio)
// Halaman dibuka dengan window.FILM_TIMING = timing.json, kemudian render(t) dipanggil untuk setiap bingkai.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const HERE = path.resolve(__dirname, '..'), PAGE = 'file://' + path.resolve(HERE, '..', 'index.html');
const FPS = +(process.argv[2] || 30), WK = +(process.argv[3] || 3), TM = JSON.parse(fs.readFileSync(path.join(HERE, 'timing.json'), 'utf8'));
const OUT = path.join(HERE, 'out'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const DUR = TM.d.reduce((a, b) => a + b, 0), TOTAL = Math.round(DUR * FPS), per = Math.ceil(TOTAL / WK), t0 = Date.now();
  await Promise.all([...Array(WK)].map(async (_, w) => {
    const a = w * per, b = Math.min(TOTAL, a + per); if (a >= b) return;
    const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    pg.on('pageerror', e => { console.error('[pageerror]', e.message); process.exit(1); });
    await pg.addInitScript(t => { window.FILM_TIMING = t; }, TM);
    await pg.goto(PAGE); await pg.waitForFunction(() => window.READY === true, null, { timeout: 30000 });
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', path.join(OUT, `seg_${w}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = a; f < b; f++) {
      await pg.evaluate(t => window.render(t), f / FPS);
      const buf = await pg.screenshot({ type: 'jpeg', quality: 93 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (w === 0 && f % (FPS * 10) === 0) console.log(`${((f - a) / (b - a) * 100).toFixed(0)}%  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await br.close();
  }));
  fs.writeFileSync(path.join(OUT, 'segs.txt'), [...Array(WK).keys()].map(w => `file 'seg_${w}.mp4'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'segs.txt'), '-c', 'copy', path.join(OUT, 'gambar.mp4')]);
  for (let w = 0; w < WK; w++) fs.rmSync(path.join(OUT, `seg_${w}.mp4`), { force: true });
  console.log('siap', path.join(OUT, 'gambar.mp4'), `${((Date.now() - t0) / 1000).toFixed(0)} s`);
})();
