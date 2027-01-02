---
name: video-studio
description: Turn Quran recitation, doa or nasyid clips into fully animated videos in 23 different looks (claymation, ink wash, mosaic, pop-up book, wooden toys, glowing line art, anime sea, pixel art, papercut, block world, low-poly, shadow puppet, glowing sand, cosmic zoom, lantern night, floating dioramas and more), with word-by-word Arabic, Malay meaning and reciter credit, vertical or horizontal. Use when the user (writes in Malay) asks for varied or creative animation, "trend", "pelbagaikan animasi", "macam-macam gaya", "versi lawak/kanak-kanak/dewasa", "melintang", or wants several clips that must not look alike.
---

# Video studio

Reply in short, plain Malay. The rules in `video-mengaji` on credit, captions, outros and the creator's own voice also apply here.

## Rules
- Every video in a batch gets its own look and its own story, taken from what the verse says. Platforms demote templated videos.
- Longer than 2 minutes: horizontal, `"wide": 1` in `meta.json`. Otherwise 9:16.
- Never depict Allah, prophets or angels. Verses naming them get landscape, light or lanterns only. Paradise and hell scenes are illustrations; say so in the caption.
- Comedy only on doa or everyday talk, never laid over Quran recitation. Children's style is fine for both.
- Quran text comes from the dataset. For doa and nasyid use the clip's own on-screen subtitles.

## Steps
1. `bash scripts/setup.sh W` creates `W/studio`. Playwright's Chromium must be available (`export NODE_PATH=$(npm root -g)`).
2. Words and timing: add the verses to `phrases.py` as `(word count, Malay meaning)` per phrase, add the job to `JOBS` in `align.py`, then run `align.py <scratch>`. It needs the `video-mengaji` setup (Whisper, Quran data) and `n/<src>/voice.wav`; adjust its paths. Check `err` is below about 0.12, `missing=[]`, and no phrases squeezed into the last second.
3. Write the scene as `export const <job> = ctx => ({scene, cam, update(t), fps, vig, fade})` in a file under `src/` (`build.sh` picks up every file there). `ctx.segs[k].st[0]` is the start of phrase k: hang every beat on it.
4. Add title and credit to `meta.json`, put `data/<job>.json` and `data/<job>.wav` in place, `bash build.sh`.
5. `node render.cjs still <job> 1,8,20` writes a contact sheet to `prev/<job>.jpg`. Look at one still per beat and check nothing important sits behind the text panel.
6. `node render.cjs video <job> 4` writes `out_<job>.mp4`; it resumes finished chunks, so delete `seg/<job>` after changing a scene. Run it in the background.

## The creator's own voice first
The creator records short intros themselves. Never synthesise or imitate the voice, and never commit the recordings: this repo is public.
- `prep_intro.py <scratch> <job>` (phrases and cuts in `phr_intro.py`, `INTRO_DIR` = folder with `intro<N>_bersih.wav`) puts intro N in front, then the recitation, and writes `t0` and the timed intro words to `data/<job>.json`. The renderer shows those words until `t0`. Adjust the script's paths first.
- Spread the intros evenly over a batch.
- Scenes start at t = 0, before the first verse, so the opening picture must already be worth watching. `ctx.t0` is the moment recitation begins.

## Looks (in `src/`)
| Job | File | Look |
|---|---|---|
| hutang | a.js | claymation at 12 fps, comic debt boulder |
| ibrahim | a.js | children's storybook, stones light up per step |
| halua | a.js | block world, weather follows the heart |
| furqan | b.js | layered papercut |
| nur | b.js | niche, lamp, star, olive tree |
| hajj | b.js | low-poly city quake |
| imran | c.js | floating dioramas |
| kursi | c.js | powers-of-ten zoom, loops |
| selawat | c.js | lantern night |
| muzzammil | c.js | 30,000 grains of glowing sand |
| mulk | d.js | low-poly cosmos, 16:9 |
| maarij | d.js | shadow puppets on canvas, 16:9 |
| syuara | e.js | ink-wash night, 2D |
| kiblat | e.js | one glowing line drawing itself, 2D |
| fatihah | f.js | pop-up book, one spread per verse |
| taubat | f.js | cel-shaded anime sea |
| rezeki | f.js | painted wooden toys, 12 fps stop-motion |
| sad | g.js | living mosaic, tiles flip between pictures, 2D |
| qunut | g.js | 16-bit pixel art, 16:9 |
| sharh | h.js | chalk drawings on a blackboard, 2D |
| qadr | h.js | stained glass, 2D |
| zalzalah | h.js | linocut poster, 2D |
| rahman | i.js | batik canting, wax lines and spreading dye, 2D, 16:9 |

Daily production (2 portrait + 1 landscape without the user sending anything): follow `harian/HARIAN.md`.

`src/kit.js` has the shared parts: `chibi` character (poses, faces, tears, prayer), houses, mosque, trees, planet, rain, particles, camera tracks.
