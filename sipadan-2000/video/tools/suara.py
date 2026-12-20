"""Suara latar: python3 tools/suara.py  (perlu pakej edge-tts; PYTHONPATH ke folder yang memasangnya)
Baca narasi.json, jana suara ms-MY untuk setiap baris ke vo/<id>.wav (48 kHz mono, senyap hujung dipotong), tulis vo/dur.json.
Baris yang sudah ada fail .wav dilangkau."""
import asyncio, json, os, subprocess, sys
import ssl, edge_tts, edge_tts.communicate as _c
CA = os.environ.get('SSL_CERT_FILE') or ('/root/.ccr/ca-bundle.crt' if os.path.exists('/root/.ccr/ca-bundle.crt') else None)
if CA: _c.SSL_CTX = ssl.create_default_context(cafile=CA)   # sijil proksi rangkaian, jika ada
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE = os.environ.get('SUARA', 'ms-MY-OsmanNeural'); RATE = os.environ.get('KADAR', '-6%')
N = json.load(open(os.path.join(HERE, 'narasi.json'), encoding='utf-8'))
os.makedirs(os.path.join(HERE, 'vo'), exist_ok=True)
async def one(L):
    wav = os.path.join(HERE, 'vo', L['id'] + '.wav')
    if os.path.exists(wav): return
    mp3 = wav[:-4] + '.mp3'
    await edge_tts.Communicate(L['say'], VOICE, rate=RATE, proxy=os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')).save(mp3)
    trim = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-af', trim, '-ar', '48000', '-ac', '1', wav], check=True)
    os.remove(mp3)
async def main():
    for L in N['lines']: await one(L); print('ok', L['id'], flush=True)
asyncio.run(main())
dur = {}
for L in N['lines']:
    w = os.path.join(HERE, 'vo', L['id'] + '.wav')
    dur[L['id']] = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w], capture_output=True, text=True).stdout)
json.dump(dur, open(os.path.join(HERE, 'vo', 'dur.json'), 'w'), indent=1)
print('jumlah', round(sum(dur.values()), 1), 's')
