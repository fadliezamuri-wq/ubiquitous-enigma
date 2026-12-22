# topeng sudut bulat untuk tetingkap penceramah + sari kata .srt
import json, os
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(H + '/data.json')); m = Image.new('L', (3600, 2700), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 3599, 2699), 120, fill=255); m.resize((900, 675), Image.LANCZOS).save(H + '/out/topeng.png')
json.dump([dict(t0=a + D['T0'], t1=b + D['T0'], text=c.replace('|', ' ')) for a, b, c in D['caps']], open(H + '/out/cues.json', 'w'))
