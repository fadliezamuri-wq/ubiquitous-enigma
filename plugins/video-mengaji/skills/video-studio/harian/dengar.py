# dengar.py <whisper model dir> <work> <id..> : word timings of new recitations -> <work>/stt/<id>.json (about 1/4 of the audio length per core)
import sys,os,json,glob,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel(sys.argv[1],device='cpu',compute_type='int8',cpu_threads=4);S=sys.argv[2];os.makedirs(S+'/stt',exist_ok=True)
for id in sys.argv[3:]:
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',glob.glob(f'{S}/src/{id}.*')[0],'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True,check=True).stdout,np.int16).astype(np.float32)/32768
    sg,_=m.transcribe(a,language='ar',word_timestamps=True,beam_size=2,condition_on_previous_text=False);W=[(round(w.start,2),round(w.end,2),w.word.strip()) for s in sg for w in s.words]
    json.dump(W,open(f'{S}/stt/{id}.json','w'),ensure_ascii=False);print(id,len(W),'words')
