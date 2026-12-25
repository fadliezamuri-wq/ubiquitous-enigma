"""Suara zikir (edge-tts, ar-SA-HamedNeural). Output: out/tts/1..4.mp3"""
import asyncio, edge_tts, json, os
H = os.path.dirname(os.path.abspath(__file__)); Z = json.load(open(H + '/data.json'))['z']; os.makedirs(H + '/out/tts', exist_ok=True)
async def one(i, s):
    p = f'{H}/out/tts/{i + 1}.mp3'
    if os.path.exists(p) and os.path.getsize(p): return
    for a in range(5):
        try: return await edge_tts.Communicate(s, 'ar-SA-HamedNeural', rate='-46%', pitch='-4Hz').save(p)
        except Exception as e: err = e; await asyncio.sleep(1.5)
    raise err
async def main(): await asyncio.gather(*[one(i, z['a']) for i, z in enumerate(Z)])
asyncio.run(main())
