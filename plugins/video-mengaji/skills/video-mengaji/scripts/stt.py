import sys, json
from faster_whisper import WhisperModel
m = WhisperModel(sys.argv[1], device="cpu", compute_type="int8")
import wave,numpy as np
w=wave.open(sys.argv[2]);aud=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
segs, info = m.transcribe(aud, language="ar", word_timestamps=True, beam_size=5)
out=[]
for s in segs:
    print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text}", flush=True)
    out.append({"start":s.start,"end":s.end,"text":s.text,"words":[(w.start,w.end,w.word) for w in s.words]})
json.dump(out, open(sys.argv[3],"w"), ensure_ascii=False)
