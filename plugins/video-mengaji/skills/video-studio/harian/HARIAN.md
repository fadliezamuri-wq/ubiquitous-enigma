# Kerja harian: 3 video mengaji

Three finished videos a day without the creator sending anything. Everything here is self-contained; `W` is a scratch folder, `H` is this folder, `P` is its parent (the video-studio skill). Read `P/SKILL.md` for the rules.

## Source
`sumber.json` lists recitations on Wikimedia Commons that the reciters published as **CC0** (any use, including commercial). Use only these. Al Quran Cloud, EveryAyah and QuranicAudio limit their audio to non-commercial use, and other people's TikTok or YouTube clips are not ours to take. Wikimedia allows roughly one download per 10 minutes from here: `ambil.py` waits when asked. Never work around the limit.

## Steps
1. Get the branch: `git fetch origin claude/confident-dirac-o79nvd && git checkout claude/confident-dirac-o79nvd && git pull`. `log.json` says what has been made.
2. Creator's voice: download `intro1.m4a` to `intro4.m4a` with the Google Drive connector (file ids are in the task prompt), copy the saved files to `W/voice/`, run `suara.sh W/voice`. If Drive cannot be reached, stop and tell the user; never synthesise the voice.
3. `bash P/scripts/setup.sh W`, `python3 H/ambil.py W` (Quran text), then `python3 H/pilih.py W/quran.json` and pick 3 passages: different surahs, complete in meaning, one of them hopeful. If fewer than 15 passages are left, time another recitation from `sumber.json` that has no file in `masa/`: `ambil.py`, `dengar.py` (Whisper model from `video-mengaji/scripts/setup.sh`), `masa.py W/stt W/quran.json <id>`.
4. Start `python3 H/ambil.py W <id> <id> <id>` in the background (up to 30 minutes) and meanwhile write:
   - `W/job/<job>.json`: `{"job","id","intro":1-4,"title":["Surah ...","Ayat a – b  •  short hook"],"P":[[verse, number of words, "Malay meaning"],...]}`. Split long verses into phrases of up to about 9 words. Word counts per verse must add up to the count `pilih.py` prints. Translate faithfully into standard Malay and compare with a published translation (`https://api.alquran.cloud/v1/ayah/<s:v>/ms.basmeih`).
   - one new scene file `P/project/src/h<date>.js` exporting `<job>` for each video. Invent a look that is not in the table in `SKILL.md` nor in the last 15 `gaya` entries of `log.json`; each verse gets its own picture. Flat 2D scenes (see `h.js`) are quickest to render. Keep y 90-330 clear for the title and everything important above y 1200. `build.sh` picks up new files by itself.
5. `INTRO_DIR=W/voice python3 H/sedia.py W W/job/<job>.json` for each. Weak verses or repeats: pick another passage.
6. Copy the scene file to `W/studio/src/`, `bash build.sh`, render stills (one per verse plus the opening at 1 s) and look at them. Fix, look again.
7. `node render.cjs video <job> 4`, one after another, in the background. Then `python3 H/semak.py W/studio <jobs>` and look at each `prev/akhir_<job>.jpg`.
8. Captions for Facebook, TikTok and YouTube (title, description, `[nama channel kamu]`), in the format of `output/kapsyen_batch2.md`, written to `output/harian/<date>.md`. Credit line `🎙️ Qari: <name> (Wikimedia Commons, CC0)`. No invented hadith, virtues or promises of views.
9. Add one entry per video to `log.json`: `{"tarikh","job","id","sura","v":[a,b],"gaya","intro"}`; rotate the intros 1-4 from the last entry. Commit scene, log, captions and new timing files; never mp4 or voice files (public repo). Push to `claude/confident-dirac-o79nvd`, no pull request.
10. Copy the videos to `output/harian/`, add them to `.git/info/exclude`, send all three with SendUserFile, and paste the captions in the reply in short, plain Malay. Do not post anywhere.

If one video fails, deliver the others and say plainly what went wrong.
