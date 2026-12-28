"""Generate the HyperFrames index.html for the photo-avatar recitation (Al-Kahf 103-104)."""
import json, html, sys
S, P = sys.argv[1], sys.argv[2]
OPEN = str.maketrans({"ٗ": "ࣰ", "ٞ": "ࣱ", "ٖ": "ࣲ"})
q = json.load(open(f'{S}/npm/qj/package/dist/quran.json'))[17]['verses']
V = {n: q[n-1]['text'].translate(OPEN).split() for n in (103, 104)}
stt = json.load(open(f'{S}/w4/stt.json'))
def num(n): return "۝" + "".join(chr(0x660+int(c)) for c in str(n))
def times(sg, ws):
    st = [w[0] for w in sg['words']]; n, m = len(ws), len(st)
    return st if n == m else [st[min(m-1, round(k*m/n))] for k in range(n)]
WS = [V[103], V[104][:6], V[104][6:], V[104][6:]]; NUM = [103, None, 104, 104]
TR = ["Katakanlah: “Mahukah Kami khabarkan kepada kamu tentang orang-orang yang paling rugi amalannya?",
      "Iaitu orang-orang yang sia-sia usahanya dalam kehidupan dunia,",
      "sedang mereka menyangka bahawa mereka berbuat sebaik-baiknya.”",
      "sedang mereka menyangka bahawa mereka berbuat sebaik-baiknya.”"]
DUR = 34.0
T0 = [max(0.2, times(stt[k], WS[k])[0]-0.3) for k in range(4)]
caps, js = [], []
for k, ws in enumerate(WS):
    t0 = T0[k]; t1 = T0[k+1]-0.02 if k < 3 else DUR-0.5
    st = [min(s, t1-0.5) for s in times(stt[k], ws)]
    spans = "".join(f'<span class="w" id="c{k}w{i}">{html.escape(w)}</span> ' for i, w in enumerate(ws))
    if NUM[k]: spans += f'<span class="n">{num(NUM[k])}</span>'
    caps.append(f'''      <div id="cap{k}" class="clip cap" data-start="{t0:.2f}" data-duration="{t1-t0:.2f}" data-track-index="2">
        <div class="inner" id="in{k}"><div class="ar" dir="rtl">{spans}</div><div class="tr">{html.escape(TR[k])}</div></div>
      </div>''')
    js.append(f'tl.fromTo("#in{k}",{{opacity:0,y:24}},{{opacity:1,y:0,duration:0.45,ease:"power3.out"}},{t0:.2f});')
    js.append(f'tl.to("#in{k}",{{opacity:0,y:-12,duration:0.3,ease:"power2.in"}},{t1-0.32:.2f});')
    for i, s in enumerate(st):
        js.append(f'tl.to("#c{k}w{i}",{{color:"#f6c54a",textShadow:"0 0 18px rgba(246,197,74,.65), 0 3px 10px rgba(0,0,0,.8)",duration:0.15,overwrite:"auto"}},{s:.2f});')
        if i+1 < len(st): js.append(f'tl.to("#c{k}w{i}",{{color:"#ffffff",textShadow:"0 3px 10px rgba(0,0,0,.8)",duration:0.25,overwrite:"auto"}},{st[i+1]:.2f});')
page = open(f'{P}/index.html').read()
a = page.index('      <div id="cap0"'); b = page.index('    </div>\n    <script>')
page = page[:a] + "\n".join(caps) + "\n" + page[b:]
a = page.index('      tl.fromTo("#in0"'); b = page.index('      window.__timelines')
page = page[:a] + "\n".join("      "+j for j in js) + "\n" + page[b:]
open(f'{P}/index.html', 'w').write(page)
