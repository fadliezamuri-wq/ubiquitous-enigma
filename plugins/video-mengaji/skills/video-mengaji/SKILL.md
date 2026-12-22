---
name: video-mengaji
description: Turn a Quran recitation clip (TikTok/Reels/m4a) into the creator's flat cartoon "jemaah" video - avatar matching the reciter, lip-sync, word-by-word Quran text, Malay translation, reciter credit, cut into 45-60 s parts, optional spoken intro in the creator's own voice, plus ready-to-paste captions. Use when the user (writes in Malay) sends recitation videos/audio and says "buat ni", "buat video", "buat ni pula", or asks for captions/intro scripts for these videos.
---

# Video mengaji (kartun jemaah)

The user writes in Malay and posts these videos on TikTok, Reels and Facebook for monetisation. Reply in short, plain Malay. Keep token use low: no long narration, one preview check, then render.

## Standing rules (from the user and their Meta dashboard)

- **Style is locked**: flat cartoon imam in front of a row of jemaah, cream background. The front avatar follows the reciter's look in the clip (skin, kopiah/ghutra, beard, glasses, clothes colour). Eyes closed, mouth lip-synced to the audio.
- **Reciter name always shown** under the title: `Qari: <name>` when it appears on the clip, else `Sumber: @<account>` from the watermark.
- **Subtitles never cut off**: Arabic words highlight gold one by one; Malay translation below; all inside the safe zone (renderer already handles this).
- **45-60 s per video** (Meta benchmark). Cut long recitations into parts at verse ends; label `Bahagian n/N` or a series name in the title. Long silences are shortened automatically.
- **Hook in the first 3 s**: text appears from frame 0, no dark fade-in when there is an intro.
- **Intro in the creator's own voice** (original commentary for monetisation): give the user a 5-6 s script per part, they record it, you mix it in front. Never synthesise or imitate their voice.
- **Captions**: 2-3 sentences on the meaning/benefit of the verses, the qari line, hashtags. Do not invent hadith or virtues; stick to what the verses say.
- Do not commit or push the mp4 files (keep them out of git); scripts may be committed.

## Pipeline

Work folder `W` (use the session scratchpad). First time per machine:

```bash
bash <skill>/scripts/setup.sh $W      # copies scripts, installs faster-whisper, fonts-inter, Quran data, Amiri font, Whisper model
```

### 1. Look at each upload
For every clip, make `W/wNN/` and extract audio, two frames and a transcript:

```bash
ffmpeg -v error -y -i IN -vn -ac 2 -ar 44100 W/wNN/voice.wav
ffmpeg -v error -y -i IN -vn -ac 1 -ar 16000 W/wNN/v16.wav
ffmpeg -v error -y -ss 1 -i IN -frames:v 1 -vf scale=480:-1 W/wNN/a.jpg   # plus one mid-clip frame
python3 W/stt.py W/npm/model W/wNN/v16.wav W/wNN/stt.json
```
Put several frames side by side in one image to view them cheaply. From the transcript identify surah and verses (Whisper Arabic is rough; match by sense). From the frames read the reciter name/watermark and the look. Identical re-uploads: compare `md5sum` and say so instead of redoing.

### 2. Plan the parts
Verse boundaries come from the transcript segment times. Aim for 45-60 s after silence trimming (trimming saves about 10%). A long verse may be split across two parts. Very long uploads (e.g. 10 min) become a numbered series.

### 3. Translations
`W/jobs/tr_ms.json` maps `"sura:verse"` to Malay text. Add any missing verses yourself in standard Malay (Indonesian reference: `W/npm/qj/package/dist/quran_id.json`). If the reciter reads only part of a verse, translate only that part.

### 4. parts.json and prep
One entry per output video (see `data/example_parts.json`):

```json
{"job": "taha01", "src": "w25", "a": 0, "b": 50.5, "sura": 20, "v": [1, 7],
 "title": ["Bacaan Surah Taha", "Ayat 1 – 7  •  Kisah Nabi Musa 1/11"],
 "qari": "Qari: Syeikh Bader Albisher",
 "look": {"skin": [[236,200,170,255],[218,178,146,255]], "kop": "white", "beard": "short",
          "eyes": "closed", "mic": "stand", "baju": [248,248,246]},
 "intro": "optional on-screen intro text"}
```
Look keys: `skin` (two RGBA tones), `kop` (null, "white", "black", "grey", "maroon"), `hair` ("short", "curly"), `hair_col`, `beard` (null, "stubble", "short", "full"), `glasses`, `scarf`, `eyes` ("closed"), `mic` ("stand", "condenser"), `baju` (RGB).

```bash
cd W && python3 prep.py W jobs/parts.json
```
It cuts `a`-`b`, shortens silences over 0.7 s, re-transcribes the part, aligns each segment to the Quran words and writes `jobs/<job>.json`. Check the printed `score=` per segment; below about 0.75 means a wrong verse range or bad cut. Fix and rerun (transcripts are cached per part).

### 5. Preview, then render
```bash
cd W && python3 render9.py W <job> 300     # one frame -> W/v8/<job>/preview.png; look at it once
cd W && python3 render9.py W <job>         # full video -> W/v8/<job>/final.mp4
```
Append `_kaaba` to the job name (`render9.py W taha01_kaaba`) for the night Masjidil Haram/Kaaba background version.
Rendering takes about 3-4 min per minute of video. Run several parts in one background command with a long timeout, copy each `final.mp4` to the repo `output/kartun_<job>.mp4`, add it to `.git/info/exclude`, then send them all with SendUserFile.

### 6. Intro in the user's voice
Give per-part scripts like: `"Surah An-Nahl ayat 72, bahagian satu. Share dan follow ya."` (5-6 s; longer intros push the video past 60 s). When the recordings arrive:

```bash
bash <skill>/scripts/intro.sh REC.m4a W/<src>/<job>/voice.wav W/<src>/intro_<job>.wav
```
Then set `"intro"` (the on-screen text, spelled correctly, e.g. "An-Nahl") on that part in parts.json, rerun `prep.py` and render again. The renderer puts the intro first with the text card, keeps the avatar's mouth closed during it, then starts the recitation.

### 7. Deliver
Send the videos, then a table (part, verses, duration) and one caption per video:

```
<hook sentence about the verses> 🤍 <1-2 sentences of meaning/lesson>. <call to action: share/follow/tonton bahagian 1>.
🎙️ Qari: <name>   (or Sumber: @account)
#<Surah> #<Tema> #QuranRecitation #Tilawah #Mengaji
```
For a series, give a short opening line per part plus one shared footer, and advise posting one part a day at the same time, pinning part 1.

## Monetisation note
Re-uploading other reciters' audio is high-risk for YouTube Content ID, TikTok originality and Facebook unoriginal-content checks. The spoken intro, cartoon visuals and translation add original value, but advise the user to credit the qari and, where possible, get written permission.

## 3D version
For a 3D (Remotion + Three.js) version, such as a boy in sujud on a ship in a storm, or in a room by candlelight, use the `video-3d` skill in this plugin.
