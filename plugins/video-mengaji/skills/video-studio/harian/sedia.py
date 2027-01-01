# sedia.py <work> <job.json> : cut verses from a CC0 recitation, put the creator's intro in front, write data/<job>.json + .wav
# job.json: {"job","id","P":[[verse,words,"Malay"],..],"intro":1-4,"title":[a,b]}   work has src/ (recitations), quran.json, studio/
import json,re,sys,os,wave,subprocess,glob,numpy as np
D=os.path.dirname(os.path.abspath(__file__));S=sys.argv[1];c=json.load(open(sys.argv[2]));SR=44100;job=c['job'];O=f"{S}/studio";UN=os.environ['INTRO_DIR']
q=next(x for x in json.load(open(D+'/sumber.json')) if x['id']==c['id']);M=json.load(open(f"{D}/masa/{c['id']}.json"));V=json.load(open(S+'/quran.json'))[q['sura']-1]['verses']
OPEN=str.maketrans({"ٗ":"ࣰ","ٞ":"ࣱ","ٖ":"ࣲ"});num=lambda n:"۝"+"".join(chr(0x660+int(k)) for k in str(n))
vs=list(dict.fromkeys(p[0] for p in c['P']));assert vs==list(range(vs[0],vs[-1]+1));pcm=lambda *a:np.frombuffer(subprocess.run(['ffmpeg','-v','error',*a,'-f','s16le','-ar',str(SR),'-ac','2','-'],capture_output=True,check=True).stdout,np.int16).reshape(-1,2).astype(np.float32)/32768
f=glob.glob(f"{S}/src/{c['id']}.*")[0];first=next(x for x in M[str(vs[0])]['st'] if x is not None);last=M[str(vs[-1])]['end'];nx=M.get(str(vs[-1]+1));pv=M.get(str(vs[0]-1))
a=max(0,first-.35,(pv['end']+first)/2 if pv and pv['end'] else 0);nxs=next((x for x in nx['st'] if x is not None),None) if nx else None;b=min(last+1.6,(nxs-.12) if nxs else 1e9)
x=pcm('-ss',str(a),'-t',str(b-a),'-i',f);e=np.sqrt(np.convolve((x.mean(1)**2),np.ones(2205)/2205,'same'));th=max(.004,np.percentile(e,90)*.05);quiet=e<th
# shorten silences longer than .9 s to .7 s, remembering the time map
cut=[];i=0;n=len(x)
while i<n:
    if quiet[i]:
        k=i+int(np.argmin(quiet[i:])) if not quiet[i:].all() else n
        if k-i>.9*SR and i>SR*.2 and k<n: cut.append((i+int(.35*SR),k-int(.35*SR)))
        i=k
    else: nz=np.argmax(quiet[i:]);i=n if not quiet[i:].any() else i+int(nz)
keep=np.ones(n,bool)
for s,k in cut: keep[s:k]=0
cs=np.cumsum(keep);T=lambda t:cs[min(n-1,max(0,int((t-a)*SR)))]/SR
y=x[keep];fd=int(.5*SR);y[-fd:]*=np.linspace(1,0,fd)[:,None]
def save(p,z):
    w=wave.open(p,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(z,-1,1)*32767).astype(np.int16).tobytes());w.close()
os.makedirs(O+'/data',exist_ok=True);t_=f'{O}/data/{job}_r.wav';save(t_,y);y=pcm('-i',t_,'-af','loudnorm=I=-15:TP=-1.5:LRA=11');os.remove(t_)
iv=pcm('-i',f"{UN}/intro{c['intro']}_bersih.wav");off=len(iv)/SR+.25;full=np.vstack([iv,np.zeros((int(.25*SR),2),np.float32),y,np.zeros((int(.9*SR),2),np.float32)]);save(f'{O}/data/{job}.wav',full);dur=len(full)/SR
segs=[]
for v in vs:
    ws=V[v-1]['text'].replace('۞','').translate(OPEN).split();m=M[str(v)];P=[p for p in c['P'] if p[0]==v];assert sum(p[1] for p in P)==len(ws)==len(m['st']),(v,len(ws),[len(ws)],ws)
    st=[None if t is None else T(t)+off for t in m['st']];k=0;end=T(m['end'])+off
    if st[0] is None: st[0]=next(t for t in st if t is not None)-.4
    for i in range(1,len(st)):
        if st[i] is not None and st[i]<st[i-1] if st[i-1] is not None else False: st[i]=None
        if st[i] is None:
            j=next((j for j in range(i,len(st)) if st[j] is not None and st[j]>=st[i-1]),None);e2=st[j] if j else min(end,st[i-1]+.6*(len(st)-i+1));st[i]=st[i-1]+(e2-st[i-1])/((j or len(st))-i+1)
    for _,w,tr in P: segs.append(dict(v=v,w=ws[k:k+w],st=[round(t,2) for t in st[k:k+w]],tr=tr,num=num(v) if k+w==len(ws) else None));k+=w
for i,s in enumerate(segs): s['end']=round(segs[i+1]['st'][0]-.05,2) if i+1<len(segs) else round(dur,2)
I={1:"Penat@.2 hari@1.0 ni?@1.3|Duduk@2.2 sekejap,@2.8 dengar@3.6 ni@4.1 dengan@4.3 aku.@4.5",2:"Jangan@.2 skrol@.9 dulu.@1.2|Dengar@2.0 ni@2.7 sekejap@2.9 dengan@3.8 aku.@4.1",3:"Setiap@.2 hari@.8 satu@1.0 peringatan@1.3 untuk@1.8 kita.@2.1|Dengar@2.9 sampai@3.2 habis,@3.4 dan@3.9 follow@4.2 ya.@4.5",4:"Assalamualaikum.@0 Berhenti@1.7 sekejap.@2.1|Dengar@3.3 ni@3.6 sampai@3.8 habis,@4.1|mungkin@5.0 ini@5.3 yang@5.6 hati@5.9 kau@6.3 perlukan@6.4 hari@6.8 ni.@7.2"}
intro=[[(w.split('@')[0],float(w.split('@')[1])) for w in L.split()] for L in I[c['intro']].split('|')]
json.dump(dict(dur=dur,t0=round(off,2),intro=intro,segs=segs),open(f'{O}/data/{job}.json','w'),ensure_ascii=False)
m=json.load(open(O+'/meta.json'));m[job]=dict(title=c['title'],qari='Qari: '+q['qari'],**({'wide':1} if dur>120 else {}));json.dump(m,open(O+'/meta.json','w'),ensure_ascii=False,indent=1)
print(job,'dur',round(dur,1),'t0',round(off,2),'| weak verses',[v for v in vs if M[str(v)]['ok']<.7],'repeats',[v for v in vs if M[str(v)].get('ulang')]);[print(round(s['st'][0],1),s['tr']) for s in segs]
