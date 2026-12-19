# Transkrip audio Melayu dengan perkataan bermasa: python asr.py <audio/video> <out.json> [model=small]
# ffmpeg menyahkod audio terus ke numpy (mengelak ralat PyAV dalam faster-whisper).
import sys, json
from faster_whisper import WhisperModel
m = WhisperModel(sys.argv[3] if len(sys.argv)>3 else "small", device="cpu", compute_type="int8")
import subprocess, numpy as np
raw=subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-f","s16le","-ac","1","-ar","16000","-"],capture_output=True).stdout
aud=np.frombuffer(raw,np.int16).astype(np.float32)/32768
segs, info = m.transcribe(aud, language="ms", word_timestamps=True, vad_filter=False)
words=[]
for s in segs:
    for w in s.words: words.append({"w":w.word.strip(),"t0":round(w.start,2),"t1":round(w.end,2)})
json.dump(words, open(sys.argv[2],"w"), ensure_ascii=False, indent=0)
print(" ".join(f"{x['w']}@{x['t0']}" for x in words))
