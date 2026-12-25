"""Viterbi alignment of Whisper words to Quran words (handles repeats and words Whisper missed) -> data/<job>.json"""
import json,re,subprocess,os,sys
from difflib import SequenceMatcher
S=sys.argv[1]; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from phrases import T
Q=json.load(open(f"{S}/npm/qj/package/dist/quran.json"))
OPEN=str.maketrans({"ٗ":"ࣰ","ٞ":"ࣱ","ٖ":"ࣲ"})
num=lambda n:"۝"+"".join(chr(0x660+int(c)) for c in str(n))
def norm(w):
    w=w.replace("ٰ","ا"); w=re.sub(r"[ً-ٰٟۖ-ۭ࣪-ࣿـ]","",w); w=w.translate(str.maketrans("أإآٱىةؤئ","اااايهوي")); return re.sub(r"[^ء-ي]","",w)
JOBS=[("mulk","02",6.8,195.8,67,1,12),("furqan","03",0,58.0,25,47,50),("nur","04",0,81.5,24,35,35),("ibrahim","05",0,24.6,14,12,12),("hajj","06",0,55,22,1,2),
("imran","07",0,97.2,3,133,136),("maarij","08",0,347,70,1,44),("kursi","09",0,65,2,255,255),("halua","10",0,35.2,70,19,23),("selawat","11",0,34.5,33,56,56),("muzzammil","12",0,56.3,73,9,14)]
only=sys.argv[2:]
for job,src,a,b,su,v0,v1 in JOBS:
    if only and job not in only: continue
    D=f"{S}/k/data"; wav=f"{D}/{job}.wav"
    if not os.path.exists(wav):
        subprocess.run(f"ffmpeg -v error -y -ss {a} -to {b} -i {S}/n/{src}/voice.wav -af silenceremove=start_periods=1:start_threshold=-40dB:stop_periods=-1:stop_duration=0.9:stop_threshold=-38dB,loudnorm=I=-15:TP=-1.5,apad=pad_dur=1.0 -ar 44100 {wav} && ffmpeg -v error -y -i {wav} -ac 1 -ar 16000 {D}/{job}16.wav",shell=True,check=True)
        subprocess.run(f"python3 {S}/stt.py {S}/npm/model {D}/{job}16.wav {D}/{job}_stt.json",shell=True,check=True,capture_output=True)
    W=[w for g in json.load(open(f"{D}/{job}_stt.json")) for w in g["words"] if norm(w[2])]
    dur=float(subprocess.check_output(f"ffprobe -v error -show_entries format=duration -of csv=p=0 {wav}",shell=True))
    QW=[]; ph=[]
    for v in range(v0,v1+1):
        ws=Q[su-1]["verses"][v-1]["text"].replace("۞","").translate(OPEN).split(); P=T[f"{su}:{v}"]
        assert sum(n for n,_ in P)==len(ws),(su,v,len(ws),sum(n for n,_ in P))
        i=0
        for n,tr in P:
            for k in range(n): QW.append((ws[i],v,i,len(ph))); i+=1
            ph.append((v,tr,i==len(ws)))
    N=len(QW); qn=[norm(q[0]) for q in QW]
    sim=[[1-SequenceMatcher(None,norm(w[2]),x).ratio() for x in qn] for w in W]
    C=[[0.0]*N for _ in W]; B=[[0]*N for _ in W]
    for j in range(N): C[0][j]=sim[0][j]+0.08*j
    for i in range(1,len(W)):
        gap=W[i][0]-W[i-1][1]
        for j in range(N):
            best=(9e9,0)
            for p in range(N):
                d=j-p; c=0 if d==1 else 0.35 if d==0 else (0.35*(d-1) if gap<2 else 0.12*(d-1)) if d>0 else 1.6
                if C[i-1][p]+c<best[0]: best=(C[i-1][p]+c,p)
            C[i][j]=best[0]+sim[i][j]; B[i][j]=best[1]
    j=min(range(N),key=lambda x:C[-1][x]+0.4*(N-1-x)); path=[j]
    for i in range(len(W)-1,0,-1): j=B[i][j]; path.append(j)
    path.reverse(); seq=[]
    for i,q in enumerate(path):
        if seq and seq[-1][0]==q: continue
        if seq and q-seq[-1][0]>1:
            n=q-seq[-1][0]; t0,t1=seq[-1][1],W[i][0]
            for k in range(1,n): seq.append((seq[-1][0]+1,t0+(t1-t0)*k/n))
        elif not seq and q>0:
            for k in range(q): seq.append((k,W[i][0]*k/q))
        seq.append((q,W[i][0]))
    last=seq[-1][0]
    for k in range(last+1,N): seq.append((k,seq[-1][1]+0.6))
    segs=[]
    for q,t in seq:
        w,v,i,pi=QW[q]
        if not segs or segs[-1]["p"]!=pi or q<=segs[-1]["q"]: segs.append(dict(p=pi,q=q,v=v,i0=i,w=[],st=[],tr=ph[pi][1]))
        s=segs[-1]; s["w"].append(w); s["st"].append(round(t,2)); s["q"]=q; s["num"]=num(v) if ph[pi][2] and (q==N-1 or QW[q+1][3]!=pi) else None
    for i,s in enumerate(segs): s["end"]=round(segs[i+1]["st"][0]-0.05,2) if i+1<len(segs) else dur
    err=sum(sim[i][q] for i,q in enumerate(path))/len(W)
    json.dump(dict(dur=dur,segs=segs),open(f"{D}/{job}.json","w"),ensure_ascii=False)
    print(f"## {job} dur={dur:.1f} err={err:.2f} missing={sorted(set(range(N))-{q for q,_ in seq})}")
    for s in segs: print(f"  {s['st'][0]:6.1f}-{s['end']:6.1f} v{s['v']} n={len(s['w'])}", " ".join(norm(x) for x in s["w"])[:60])
