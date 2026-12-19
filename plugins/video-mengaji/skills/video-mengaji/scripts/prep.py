"""Cut a recitation into sub-minute parts at verse boundaries, shorten long silences, transcribe each part
and align Whisper segments to the Quran text. Writes jobs/<job>.json for render9.py.
usage: prep.py <scratch> <parts.json>"""
import sys, json, os, re, subprocess
from difflib import SequenceMatcher
S = sys.argv[1]; PARTS = json.load(open(sys.argv[2]))
QJ = json.load(open(f"{S}/npm/qj/package/dist/quran.json")); TR = json.load(open(f"{S}/jobs/tr_ms.json"))
OPEN = str.maketrans({"ٗ": "ࣰ", "ٞ": "ࣱ", "ٖ": "ࣲ"})
MODEL = os.path.dirname(subprocess.run(f"find {S}/npm -name model.bin", shell=True, capture_output=True, text=True).stdout.split()[0])
def num(n): return "۝" + "".join(chr(0x660+int(c)) for c in str(n))
def norm(w):
    w = re.sub(r"[ً-ٰٟۖ-ࣰۭ-ࣳـ]", "", w)
    w = w.translate(str.maketrans("أإآٱىةؤئ", "اااايهوي"))
    return re.sub(r"[^ء-ي]", "", w)

for P in PARTS:
    D = f"{S}/{P['src']}/{P['job']}"; os.makedirs(D, exist_ok=True)
    subprocess.run(f"ffmpeg -v error -y -ss {P['a']} -to {P['b']} -i {S}/{P['src']}/voice.wav -af silenceremove=start_periods=1:start_threshold=-40dB:"
                   f"stop_periods=-1:stop_duration=0.7:stop_threshold=-40dB,apad=pad_dur=0.6 {D}/voice.wav && "
                   f"ffmpeg -v error -y -i {D}/voice.wav -ac 1 -ar 16000 {D}/v16.wav", shell=True, check=True)
    if not os.path.exists(f"{D}/stt.json"):
        subprocess.run(f"python3 {S}/stt.py {MODEL} {D}/v16.wav {D}/stt.json", shell=True, check=True, capture_output=True)
    stt = [g for g in json.load(open(f"{D}/stt.json")) if g["end"]-g["start"] > 0.6]
    sura, v0, v1 = P["sura"], P["v"][0], P["v"][1]
    Q = [(w, n) for n in range(v0, v1+1) for w in QJ[sura-1]["verses"][n-1]["text"].replace("۞", "").translate(OPEN).split()]
    QN = [norm(w) for w, _ in Q]; segs = []; prev = 0
    for g in stt:
        G = " ".join(norm(w[2]) for w in g["words"]); k = len(g["words"]); best = (-1, 0, 1)
        for s0 in range(max(0, prev-30), len(Q)):
            for L in range(max(1, k-3), k+4):
                if s0+L > len(Q): break
                sc = SequenceMatcher(None, G, " ".join(QN[s0:s0+L])).ratio() - 0.002*abs(s0-prev)
                if sc > best[0]: best = (sc, s0, L)
        sc, s0, L = best; span = Q[s0:s0+L]; prev = s0+L
        ws = []
        for j, (w, n) in enumerate(span):
            ws.append(w)
            if j < L-1 and span[j+1][1] != n: ws.append(num(n))
        endv = span[-1][1]; last = s0+L == len(Q) or Q[s0+L][1] != endv
        st = [w[0] for w in g["words"]]; m = len(st)
        starts = st if m == len(ws) else [st[min(m-1, round(i*m/len(ws)))] for i in range(len(ws))]
        vs = sorted({n for _, n in span}); tr = " ".join(TR[f"{sura}:{n}"] for n in vs)
        segs.append([ws, starts, 0, endv if last else None, tr, round(sc, 2)])
        print(P["job"], f"{g['start']:6.1f}", f"score={sc:.2f}", f"v{span[0][1]}-{endv}", " ".join(ws)[:70], flush=True)
    for i, sg in enumerate(segs): sg[2] = segs[i+1][1][0]-0.15 if i < len(segs)-1 else 999
    json.dump(dict(audio=f"{D}/voice.wav", title=P["title"], qari=P["qari"], look=P["look"], intro=P.get("intro"),
                   intro_wav=f"{S}/{P['src']}/intro_{P['job']}.wav", segs=[sg[:5] for sg in segs]),
              open(f"{S}/jobs/{P['job']}.json", "w"), ensure_ascii=False)
    print(P["job"], "dur", subprocess.run(f"ffprobe -v error -show_entries format=duration -of csv=p=0 {D}/voice.wav", shell=True, capture_output=True, text=True).stdout.strip())
