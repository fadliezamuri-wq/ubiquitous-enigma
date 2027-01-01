# semak.py <studio> <job..> : final check of finished videos (streams, length, sound level, black parts) and one contact sheet per video
import sys,json,re,subprocess as sp
K=sys.argv[1];bad=0
for j in sys.argv[2:]:
    f=f'{K}/out_{j}.mp4';D=json.load(open(f'{K}/data/{j}.json'));e=[];p=json.loads(sp.run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',f],capture_output=True,text=True,check=True).stdout)
    v=next(s for s in p['streams'] if s['codec_type']=='video');d=float(p['format']['duration'])
    if not any(s['codec_type']=='audio' for s in p['streams']): e.append('no audio')
    if abs(d-D['dur'])>.5: e.append(f"length {d} vs {D['dur']}")
    if (v['width']>v['height'])!=(d>120): e.append('wrong orientation for its length')
    for a,b,n in((0,D['t0'],'intro'),(D['t0'],d,'recitation')):
        m=float(re.search(r'mean_volume: (\S+)',sp.run(['ffmpeg','-ss',str(a),'-t',str(b-a),'-i',f,'-af','volumedetect','-vn','-f','null','-'],capture_output=True,text=True).stderr)[1])
        if not -26<m<-11: e.append(f'{n} volume {m}')
    if 'black_start' in sp.run(['ffmpeg','-i',f,'-vf','scale=160:-2,blackdetect=d=0.6:pix_th=0.05','-an','-f','null','-'],capture_output=True,text=True).stderr: e.append('black section')
    if D['segs'][0]['st'][0]<D['t0']-.05: e.append('recitation overlaps the intro')
    for s in D['segs']:
        if any(b<a for a,b in zip(s['st'],s['st'][1:])): e.append('word times go backwards in verse %s'%s['v'])
    sp.run(['ffmpeg','-v','error','-y','-i',f,'-vf',f'fps={15/d},scale=240:-2,tile=8x2','-frames:v','1',f'{K}/prev/akhir_{j}.jpg']);print(j,round(d,1),'s',f"{v['width']}x{v['height']}",'OK' if not e else e);bad+=bool(e)
sys.exit(bad)
