# ambil.py <work> <id> [id..] : download the chosen CC0 recitations to <work>/src and quran.json to <work>. Waits when Wikimedia asks to.
import json,os,sys,time,subprocess,urllib.request,urllib.error
D=os.path.dirname(os.path.abspath(__file__));S=os.path.abspath(sys.argv[1]);os.makedirs(S+'/src',exist_ok=True);L={q['id']:q for q in json.load(open(D+'/sumber.json'))}
if not os.path.exists(S+'/quran.json'):
    subprocess.run(f"cd '{S}' && mkdir -p qj && cd qj && npm pack -s quran-json@3.1.2 >/dev/null && tar xzf quran-json-3.1.2.tgz && cp package/dist/quran.json ../",shell=True,check=True)
for id in sys.argv[2:]:
    u=L[id]['url'];f=f"{S}/src/{id}{os.path.splitext(u)[1]}"
    while not os.path.exists(f):
        try:
            d=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'quran-video-tool/1.0'}),timeout=180).read();open(f+'.t','wb').write(d);os.rename(f+'.t',f);print(id,len(d)//1024,'KB',flush=True)
        except urllib.error.HTTPError as e:
            if e.code!=429:raise
            w=int(e.headers.get('retry-after') or 60)+5;print('wait',w,'s',flush=True);time.sleep(w)
    time.sleep(1.5)
