# masa.py <stt dir> <quran.json> [id..] : align the word timings of a whole recitation to the Quran text -> masa/<id>.json
import json,re,sys,os,numpy as np
from difflib import SequenceMatcher
D=os.path.dirname(os.path.abspath(__file__));norm=lambda w:re.sub(r"[^ء-ي]","",re.sub(r"[ً-ٰٟۖ-ۭ࣪-ࣿـ]","",w.replace("ٰ","ا")).translate(str.maketrans("أإآٱىةؤئ","اااايهوي")))
Q=json.load(open(sys.argv[2]));only=sys.argv[3:]
def align(W,T,band):
    n,N=len(W),len(T);INF=1e9;c={}
    def sim(a,b):
        if (a,b) not in c:c[a,b]=0 if a==b else 1-SequenceMatcher(None,a,b,autojunk=False).ratio()
        return c[a,b]
    # states: word i said at text position j; skipping text .5 each, extra spoken word .55, stepping back (a repeat) 1.6
    C=np.full(N,INF);back=np.zeros((n,N),np.int32);lab=np.zeros((n,N),bool);prev=None
    for i in range(n):
        m=int(i*N/n);lo,hi=(0,N) if band>=N else (max(0,m-band),min(N,m+band));cur=np.full(N,INF)
        if prev is None: best=np.arange(N)*.5;arg=np.full(N,-1)
        else:
            k=prev-np.arange(N)*.5;run=np.minimum.accumulate(k);a=np.where(k==run,np.arange(N),0);a=np.maximum.accumulate(a);best=np.full(N,INF);arg=np.zeros(N,int);best[1:]=run[:-1]+(np.arange(1,N)-1)*.5;arg[1:]=a[:-1]
            s=prev[::-1];r2=np.minimum.accumulate(s)[::-1]+1.6;a2=np.maximum.accumulate(np.where(s==np.minimum.accumulate(s),np.arange(N),0))[::-1];u=r2<best;best=np.where(u,r2,best);arg=np.where(u,N-1-a2,arg)
        for j in range(lo,hi): cur[j]=best[j]+sim(W[i],T[j])
        if prev is not None: st=prev+.55;u=st<cur;cur=np.where(u,st,cur);arg=np.where(u,np.arange(N),arg);lab[i]=u
        back[i]=arg;prev=cur
    j=int(np.argmin(prev+(N-1-np.arange(N))*.5));P=[]
    for i in range(n-1,-1,-1):
        P.append(-1 if lab[i,j] else j);j=back[i,j]
        if j<0: P+= [-1]*i;break
    return P[::-1],sim
for q in json.load(open(D+'/sumber.json')):
    f=f"{sys.argv[1]}/{q['id']}.json"
    if (only and q['id'] not in only) or not os.path.exists(f) or not os.path.getsize(f):continue
    X=json.load(open(f));W=[(a,b,norm(w)) for a,b,w in X if norm(w)];V=Q[q['sura']-1]['verses'];v=q['v'] or [1,len(V)]
    T=[(0,k,w) for k,w in enumerate('بسم الله الرحمن الرحيم'.split())] if q['sura'] not in(1,9) and v[0]==1 else []
    T+=[(y['id'],k,norm(w)) for y in V[v[0]-1:v[1]] for k,w in enumerate(y['text'].replace('۞','').split())]
    P,sim=align([w[2] for w in W],[t[2] for t in T],160);best={};rep=set()
    for i,p in enumerate(P):
        if p>=0:
            if p in best: rep.add(T[p][0])
            best.setdefault(p,[]).append(i)
    out={};bad=[]
    for y in dict.fromkeys(t[0] for t in T):
        I=[k for k,t in enumerate(T) if t[0]==y];hit=[k for k in I if k in best];ok=[k for k in hit if sim(W[best[k][0]][2],T[k][2])<.5]
        out[y]=dict(st=[W[best[k][0]][0] if k in best else None for k in I],end=max([W[best[k][-1]][1] for k in hit],default=None),ok=round(len(ok)/len(I),2));
        if y in rep: out[y]['ulang']=1
        if out[y]['ok']<.6: bad.append(y)
    json.dump(out,open(f"{D}/masa/{q['id']}.json",'w'),separators=(',',':'));print(q['id'],'verses',len(out),'weak',bad,'repeats',sorted(rep))
