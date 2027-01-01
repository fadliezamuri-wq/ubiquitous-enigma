# pilih.py <quran.json> potret|melintang [n] : suggest recitation passages not used yet in that shape (whole verses, clean timing, no repeated phrases)
# potret = about 1 minute with the intro, melintang = 3-5 minutes
import json,sys,os,random,datetime
D=os.path.dirname(os.path.abspath(__file__));Q=json.load(open(sys.argv[1]));B=sys.argv[2];LO,MID,HI={'potret':(35,45,58),'melintang':(175,210,285)}[B];n=int(sys.argv[3]) if len(sys.argv)>3 else 8
L=json.load(open(D+'/log.json'));used={(Q0['sura'],v) for Q0 in L if Q0['bentuk']==B for v in range(Q0['v'][0],Q0['v'][1]+1)};recent=[q['sura'] for q in L[-9:]];C=[]
for s in json.load(open(D+'/sumber.json')):
    f=f"{D}/masa/{s['id']}.json"
    if not os.path.exists(f):continue
    M={int(k):v for k,v in json.load(open(f)).items()};vs=sorted(v for v in M if v>0);i=0
    while i<len(vs):
        ok=lambda v:v in M and M[v]['ok']>=.75 and not M[v].get('ulang') and M[v]['st'][0] is not None and M[v]['end'] and (s['sura'],v) not in used
        j=i;best=None
        while j<len(vs) and ok(vs[j]):
            d=M[vs[j]]['end']-M[vs[i]]['st'][0]
            if d>HI:break
            if d>=LO: best=(j,d)
            if d>=MID:break
            j+=1
        if best: C.append((s,vs[i],vs[best[0]],best[1]));i=best[0]+1
        else:i+=1
print('passages left:',len(C),'= about',len(C)//{'potret':2,'melintang':1}[B],'days | recent surahs',recent)
random.seed(str(datetime.date.today())+str(len(L)));random.shuffle(C);seen=set(recent);k=0
for s,a,b,d in C:
    if s['sura'] in seen:continue
    seen.add(s['sura']);k+=1;print(f"\n{s['id']} | {Q[s['sura']-1]['transliteration']} {s['sura']}:{a}-{b} | {d:.0f}s {s['gaya']} | {s['qari']}")
    for v in Q[s['sura']-1]['verses'][a-1:b]:print('  ',v['id'],len(v['text'].replace('۞','').split()),'words',v['text'])
    if k>=n:break
