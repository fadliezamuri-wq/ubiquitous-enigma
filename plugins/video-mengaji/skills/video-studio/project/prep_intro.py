import json,re,subprocess,sys,wave,numpy as np
from difflib import SequenceMatcher
S,job=sys.argv[1:3]; sys.path.insert(0,S+'/k3'); from phr_intro import J,I,QN,TB
exec(re.search(r'OPEN=.*?\n(?=JOBS)',open(S+'/k/align.py').read(),re.S)[0])
SR=44100; import os; UN=os.environ['INTRO_DIR']  # folder with intro<N>_bersih.wav
def rd(f):
    w=wave.open(f); return np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,w.getnchannels()).astype(np.float32)/32768
c=J.get(job) or dict(src='v7',intro=4,a=8.3,b=270.9)
A=rd(f"{S}/m/{c['src']}/voice.wav"); keep=[];p=c['a']
for x,y in c.get('cut',[]): keep.append((p,x+.45)); p=y-.45
keep.append((p,c['b'])); XF=int(.08*SR); out=np.zeros((0,2),np.float32); mp=[]
for a,b in keep:
    s=A[int(a*SR):int(b*SR)].copy()
    if len(out):
        k=np.linspace(0,1,XF)[:,None]; mix=out[-XF:]*(1-k)+s[:XF]*k; mp.append((a,b,len(out)/SR-XF/SR)); out=np.vstack([out[:-XF],mix,s[XF:]])
    else: mp.append((a,b,0)); out=s
f=int(.7*SR); out[-f:]*=np.linspace(1,0,f)[:,None]
def T(t):
    for a,b,o in mp:
        if t<=b: return max(0,t-a)+o
    return len(out)/SR
def save(f,x):
    w=wave.open(f,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); w.close()
save(f'data/{job}_r.wav',out); subprocess.run(f"ffmpeg -v error -y -i data/{job}_r.wav -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar {SR} -ac 2 data/{job}_n.wav",shell=True,check=True)
iv=rd(f"{UN}/intro{c['intro']}_bersih.wav"); n=rd(f'data/{job}_n.wav'); off=len(iv)/SR+.25
full=np.vstack([iv,np.zeros((int(.25*SR),2),np.float32),n,np.zeros((int(.9*SR),2),np.float32)]); save(f'data/{job}.wav',full); dur=len(full)/SR
W=[(T(w[0])+off,w[2]) for g in json.load(open(f"{S}/m/{c['src']}/stt.json")) for w in g['words'] if norm(w[2]) and c['a']-.3<=w[0]<=c['b']]
segs=[]
def viterbi(W,qn,free=0):
    N=len(qn);sim=[[1-SequenceMatcher(None,norm(w[1]),x).ratio() for x in qn] for w in W]
    C=[[sim[0][j]+.08*j for j in range(N)]];B=[[0]*N]
    for i in range(1,len(W)):
        r=[];bb=[]
        for j in range(N):
            v,p=min((C[-1][p]+(0 if j-p==1 else .35 if j==p else .35*(j-p-1) if j>p else 9),p) for p in range(N)); r.append(v+sim[i][j]);bb.append(p)
        C.append(r);B.append(bb)
    j=min(range(N),key=lambda x:C[-1][x]+.4*(N-1-x));path=[j]
    for i in range(len(W)-1,0,-1): j=B[i][j];path.append(j)
    path.reverse();st=[None]*N
    for i,q in enumerate(path):
        if st[q] is None: st[q]=W[i][0]
    return st,sum(sim[i][q] for i,q in enumerate(path))/len(W)
def fill(st,t0,t1):
    N=len(st)
    if st[0] is None: st[0]=t0
    i=0
    while i<N:
        if st[i] is None:
            k=i
            while k<N and st[k] is None:k+=1
            e=st[k] if k<N else min(t1,st[i-1]+.6*(k-i+1)); b=st[i-1]
            for m in range(i,k): st[m]=b+(e-b)*(m-i+1)/(k-i+1)
            i=k
        else:i+=1
    return [round(x,2) for x in st]
if job=='taubat':
    ws=json.load(open(f"{S}/npm/qj/package/dist/quran.json"))[65]["verses"][7]["text"].replace("۞","").translate(OPEN).split(); assert len(ws)==45,len(ws)
    QN=[(t,' '.join(ws[a:b]),tr) for t,(a,b),tr in TB]
if job in J and job!='taubat':
    Q=json.load(open(f"{S}/npm/qj/package/dist/quran.json"))[c['su']-1]["verses"]; QW=[]
    for v in range(c['v'][0],c['v'][1]+1):
        ws=Q[v-1]["text"].replace("۞","").translate(OPEN).split(); QW+=[(w,v,i==len(ws)-1) for i,w in enumerate(ws)]
    QW=QW[c['skip']:]; assert sum(n for n,_ in c['P'])==len(QW),(job,len(QW),sum(n for n,_ in c['P']),[(v,sum(1 for q in QW if q[1]==v)) for v in range(c['v'][0],c['v'][1]+1)])
    st,err=viterbi(W,[norm(q[0]) for q in QW]); miss=[norm(QW[i][0]) for i,x in enumerate(st) if x is None]; st=fill(st,off,dur-1); i=0
    for n,tr in c['P']:
        q=QW[i:i+n]; segs.append(dict(v=q[0][1],w=[x[0] for x in q],st=st[i:i+n],tr=tr,num=num(q[-1][1]) if q[-1][2] else None)); i+=n
else:
    err=[];miss=[]
    for i,(t,ar,tr) in enumerate(QN):
        t0=T(t)+off;t1=T(QN[i+1][0])+off if i+1<len(QN) else dur-1.2; ws=ar.split(); w=[x for x in W if t0-1.2<=x[0]<t1-.15]
        if w: s,e=viterbi(w,[norm(x) for x in ws]); err.append(round(e,2))
        else: s=[None]*len(ws)
        s=[x if x is None else max(x,t0-.3) for x in s]
        good=w and e<.45
        if not good: L=[len(norm(x))+1 for x in ws]; s=[t0+min(t1-t0-.4,len(ws)*1.1)*sum(L[:k])/sum(L) for k in range(len(ws))]; miss.append(i)
        s=fill(s,t0,t1); s[0]=min(s[0],t0+.6); segs.append(dict(v=i,w=ws,st=[round(x,2) for x in s],tr=tr,num=None))
for i,s in enumerate(segs): s['end']=round(segs[i+1]['st'][0]-.05,2) if i+1<len(segs) else round(dur,2)
intro=[[(w.split('@')[0],float(w.split('@')[1])) for w in L.split()] for L in I[c['intro']].split('|')]
json.dump(dict(dur=dur,t0=round(off,2),intro=intro,segs=segs),open(f'data/{job}.json','w'),ensure_ascii=False)
if job=='taubat': segs[-1]['num']=num(8); json.dump(dict(dur=dur,t0=round(off,2),intro=intro,segs=segs),open(f'data/{job}.json','w'),ensure_ascii=False)
print(f'## {job} dur={dur:.1f} t0={off:.2f} err={err if isinstance(err,list) else round(err,2)} filled={miss}')
for s in segs: print(f"  {s['st'][0]:6.1f}-{s['end']:6.1f} v{s['v']}",' '.join(f'{norm(w)}@{x:.1f}' for w,x in zip(s['w'],s['st'])))
