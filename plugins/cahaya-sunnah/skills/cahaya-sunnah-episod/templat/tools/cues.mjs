// Dump the film's subtitle cues as JSON for srt.py: node tools/cues.mjs <project> <lib> <out.json>
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const [proj, lib, out] = process.argv.slice(2);
const { openDemo, closeServer } = await import(pathToFileURL(path.join(lib, 'core/render/page.mjs')).href);
const { browser, page } = await openDemo(path.resolve(proj), { w: 1080, h: 1920, gl: false });
const cues = await page.evaluate(() => window.CUES.map(c => ({ t0: +c.t0.toFixed(3), t1: +c.t1.toFixed(3), text: c.txt })));
fs.writeFileSync(out, JSON.stringify(cues, null, 1)); console.log('cues', cues.length, '→', out);
await browser.close(); closeServer();
