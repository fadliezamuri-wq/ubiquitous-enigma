---
name: video-3d
description: Make a 3D (Remotion + Three.js) version of a nasyid, doa or recitation clip - a boy in sujud on a prayer mat by candlelight, either on a ship's deck in a stormy sea with heavy rain and lightning (camera zooms out to the whole ship and back in) or in a dark room at night - with the source's own Arabic subtitles highlighted word by word, the Malay meaning and the reciter credit. Use when the user (writes in Malay) asks for "3D", "kapal", "atas kapal", "hujan lebat", "zoom out zoom in", "Three.js", "Remotion", or "macam video kapal tu" for a clip.
---

# Video 3D: sujud atas kapal / dalam bilik

Reply in short, plain Malay. Keep tokens low: one preview check of 2-3 stills, then render.

Three compositions, 1080x1920, 30 fps, length follows the audio:
- **Kapal**: a tall sailing ship in a storm at night. A boy in white baju and kopiah is in sujud on a red sejadah under a cloth canopy, with a flickering candle, on the deck.
  - Heavy rain (3D and screen streaks), lightning flashes, rolling sea; the ship rocks.
  - Camera timeline, authored for 38 s and stretched to the clip: close on the boy, swing out to the whole ship, slow orbit, back in to the boy, small pull-back at the end.
- **Sujud**: the same boy, sejadah and candle in a dark room with a moonlit window; slow push-in.

Both show the title, subtitle, credit pill, Arabic line (current word gold) and Malay meaning.

## Standing rules

- **Text comes from the source video's own subtitles**, Arabic exactly as shown (no harakat added) and its Malay meaning. Do not write the Arabic from the Whisper transcript: the user noticed it did not match the singing. Read the subtitles from frames (crop the subtitle band, tile several frames in one image).
- Credit always shown: `Qari: <name>` or `Sumber: @<account>` from the watermark.
- Never commit or push the mp4 files; add them to `.git/info/exclude`.

- **Insaf**: a man lying awake in bed on a stormy night (rain, bending trees, lightning). The camera closes in on his face; he turns to the window, cries, sits up, does wudhu at a basin, and stands in solat seen from behind.
  - The storyboard times are fixed in `project/src/Insaf.tsx` (`camKeys`, the pose times `ss(44, 47.8)`, eyes and tears, the wudhu and solat times). Re-time them to the new song's lyric lines.
  - Data goes in `public/insaf.json` and `public/insaf.wav` (same format as `data.json`; `make_data.py` writes `data.json`, so rename the output or copy it).
  - When the user gives a scene-by-scene prompt, map each scene to the lyric lines, and show only the song lyrics unless they ask for the inner-voice lines.

## Steps

Work folder `W` (session scratchpad). Skill folder `K` (this folder).

1. **Setup (once per machine)**
   ```bash
   bash K/scripts/setup.sh W        # -> W/r3d with node_modules, fonts
   ```
2. **Audio and word times.** Extract the audio and run Whisper word timestamps; the video-mengaji skill has `stt.py`:
   ```bash
   ffmpeg -v error -y -i IN -vn -ac 1 -ar 16000 W/wNN/v16.wav
   python3 W/stt.py W/npm/model W/wNN/v16.wav W/wNN/stt.json
   ```
   Use the word times only for timing: one start time per word of each subtitle line. If Whisper gives fewer words, spread the line's starts across its sung span.
3. **Subtitles from the source.**
   ```bash
   ffmpeg -v error -y -i IN -vf "fps=1/2,crop=iw:ih*0.2:0:ih*0.6,scale=360:-2,tile=2x10" -frames:v 1 W/wNN/subs.jpg
   ```
   Look at it, adjust the crop if the subtitles sit elsewhere, then write `lyrics.json` like `K/example_lyrics.json`: `title`, `qari`, and `lines` with `ar` (as on screen), `tr` (its meaning, as on screen) and `st` (one start time per Arabic word).
4. **Build data.**
   ```bash
   python3 K/scripts/make_data.py W/r3d IN lyrics.json   # copies audio to public/voice.wav, writes public/data.json
   ```
5. **Preview, then render.** Check 2-3 stills, e.g. a close frame, a mid-zoom frame and a wide frame (about 5%, 30% and 45% of the clip):
   ```bash
   bash K/scripts/render.sh W/r3d Kapal W/k.png 450    # still
   bash K/scripts/render.sh W/r3d Kapal W/kapal.mp4    # full video, run in background with a long timeout
   ```
   A 38 s clip takes roughly 10 minutes for Kapal and 4 for Sujud (software WebGL, `--gl=swangle`). Copy the result to the repo as `output/3d_<name>.mp4` and send it with SendUserFile, plus a caption (hook, 1-2 sentences of meaning, credit, hashtags).

## Changing the scene

- Ship, sea, rain and lightning (`BOLTS`), and the camera timeline are all in `project/src/Kapal.tsx`. Camera blend: `s` (0 = close, 1 = wide) and the orbit angle `a`.
- Boy, sejadah, candle and room are in `project/src/Sujud.tsx`. `Kapal.tsx` reuses the same boy, sejadah and candle code.
- Keep the camera clear of masts and sails when it moves. The pull-back swings sideways first for this reason, so check a mid-zoom still after any change.
