#!/usr/bin/env python3
"""Build r3d/public/data.json + voice.wav.
usage: make_data.py <r3d dir> <audio> <lyrics.json>
lyrics.json: {"title": [title, subtitle], "qari": "Sumber: @x",
              "lines": [{"ar": "arabic text as on the source", "tr": "Malay meaning", "st": [start of each word, s]}, ...]}
Each line shows until the next one starts; the last runs to the end of the audio."""
import json, subprocess, sys
P, AUD, LY = sys.argv[1:4]
L = json.load(open(LY))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", AUD, "-ac", "2", "-ar", "44100", f"{P}/public/voice.wav"], check=True)
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{P}/public/voice.wav"]))
segs = []
for i, ln in enumerate(L["lines"]):
    w = ln["ar"].split(); st = ln["st"]
    assert len(st) == len(w), f"line {i+1}: {len(w)} words but {len(st)} start times"
    end = L["lines"][i+1]["st"][0] - 0.15 if i + 1 < len(L["lines"]) else dur
    segs.append(dict(w=w, st=st, end=end, tr=ln["tr"]))
json.dump(dict(title=L["title"], qari=L["qari"], dur=round(dur, 2), segs=segs), open(f"{P}/public/data.json", "w"), ensure_ascii=False)
print(f"ok: {len(segs)} lines, {dur:.1f} s")
