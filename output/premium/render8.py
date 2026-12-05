"""Premium night-prayer video (Al-Hadid 57:28-29): 3D night mosque with a praying figure
(three.js frames, scene2.html) + word-by-word Quran text synced to the recitation.
usage: render8.py <scratch> [frame_for_preview]"""
import sys, json, math, subprocess, wave
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from multiprocessing import Pool
S = sys.argv[1]
D = f"{S}/v7"; W, H, FPS = 1080, 1920, 30
with wave.open(f"{S}/voice.wav") as w:
    DUR = w.getnframes()/w.getframerate()
ENV = np.array([float(x) for x in open(f"{D}/env.txt").read().split()])

# ---------- Quran text with word timing ----------
OPEN = str.maketrans({"ٗ": "ࣰ", "ٞ": "ࣱ", "ٖ": "ࣲ"})
q = json.load(open(f"{S}/npm/qj/package/dist/quran.json"))[56]["verses"]
V = {n: q[n-1]["text"].translate(OPEN).split() for n in (28, 29)}
assert len(V[28]) == 21, len(V[28])
def num(n): return "۝" + "".join(chr(0x660+int(c)) for c in str(n))
SPEC = [  # words, word start times (from Whisper word timestamps), end, verse number shown, translation
    (V[28][:11], [3.4, 6.2, 7.1, 8.1, 8.8, 9.2, 10.6, 11.9, 13.0, 14.0, 14.4], 19.75, None,
     "Wahai orang-orang yang beriman! Bertakwalah kepada Allah dan berimanlah kepada Rasul-Nya, nescaya Allah memberikan kepadamu dua bahagian daripada rahmat-Nya,"),
    (V[28][11:], [19.9, 21.0, 21.6, 22.5, 24.5, 25.0, 26.2, 26.9, 28.5, 29.5], 31.7, 28,
     "dan menjadikan untukmu cahaya yang dengannya kamu berjalan, serta Dia mengampunimu. Dan Allah Maha Pengampun, Maha Penyayang."),
    (V[29][:11], [32.0, 33.4, 34.1, 34.8, 35.8, 36.8, 38.0, 38.4, 39.7, 40.2, 41.5], 41.95, None,
     "supaya Ahli Kitab mengetahui bahawa mereka tidak berkuasa sedikit pun atas kurnia Allah,"),
    (V[29][11:-4], [42.1, 43.4, 45.1, 45.7, 46.4, 47.7, 48.1], 51.6, None,
     "dan bahawa kurnia itu di tangan Allah; Dia memberikannya kepada sesiapa yang Dia kehendaki."),
    (V[29][-4:], [52.0, 53.4, 54.0, 54.7], DUR - 0.3, 29,
     "Dan Allah mempunyai kurnia yang besar."),
]
SEGS = []
for ws, st, t1, n_, tr in SPEC:
    assert len(ws) == len(st), (len(ws), len(st))
    SEGS.append(dict(words=ws, starts=st, t0=st[0]-0.35, t1=t1, num=n_, tr=tr))
FA = ImageFont.truetype(f"{S}/npm/font/package/files/amiri-quran-arabic-400-normal.woff", 70, layout_engine=ImageFont.Layout.RAQM)
FAH = ImageFont.truetype(f"{S}/npm/font/package/files/amiri-quran-arabic-400-normal.woff", 54, layout_engine=ImageFont.Layout.RAQM)
FT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 29)
FS = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf", 26)
RTL = dict(direction="rtl")

def word_sprite(wd, col):
    bb = FA.getbbox(wd, **RTL); im = Image.new("RGBA", (bb[2]-bb[0]+40, 190), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((20-bb[0], 40), wd, font=FA, fill=col, **RTL); return im
def layout(seg):
    """lines of words (RTL), each word gets (x, y) top-left in a 1080-wide card"""
    words = seg["words"] + ([num(seg["num"])] if seg["num"] else [])
    sp = FA.getlength(" ", **RTL); maxw = 900; lines, cur, cw = [], [], 0
    for i, wd in enumerate(words):
        wl = FA.getlength(wd, **RTL)
        if cur and cw + sp + wl > maxw: lines.append((cur, cw)); cur, cw = [], 0
        cw = cw + (sp if cur else 0) + wl; cur.append((i, wd, wl))
    lines.append((cur, cw))
    pos = {}
    for li, (ln, lw) in enumerate(lines):
        x = W/2 + lw/2
        for i, wd, wl in ln:
            pos[i] = (x - wl, li*112); x -= wl + sp
    return words, pos, len(lines)
GOLD, CREAM, DIM = (255, 214, 120, 255), (250, 240, 220, 255), (250, 240, 220, 110)
for seg in SEGS:
    words, pos, nl = layout(seg)
    seg["pos"], seg["nl"] = pos, nl
    seg["spr"] = {c: [word_sprite(wd, col) for wd in words] for c, col in (("g", GOLD), ("c", CREAM), ("d", DIM))}
    glow = []
    for wd in words:
        g_ = word_sprite(wd, (255, 170, 60, 255)); al_ = g_.split()[3].filter(ImageFilter.GaussianBlur(10))
        gi = Image.new("RGBA", g_.size, (255, 170, 60, 0)); gi.putalpha(al_.point(lambda v: min(255, int(v*1.6)))); glow.append(gi)
    seg["glow"] = glow
    tr = Image.new("RGBA", (W, 200), (0, 0, 0, 0)); d = ImageDraw.Draw(tr); y = 0
    line = ""; out = []
    for wd in seg["tr"].split():
        if FT.getlength(line+" "+wd) > 920 and line: out.append(line); line = wd
        else: line = (line+" "+wd).strip()
    out.append(line)
    for ln in out: d.text((W/2, y), ln, font=FT, fill=(232, 226, 240, 235), anchor="ma"); y += 40
    seg["tr_img"] = tr

# header ornament
HEAD = Image.new("RGBA", (W, 170), (0, 0, 0, 0)); hd = ImageDraw.Draw(HEAD)
hd.text((W/2, 8), "سُورَةُ الْحَدِيدِ", font=FAH, fill=(240, 200, 120, 255), anchor="ma", **RTL)
hd.line([(250, 112), (430, 112)], fill=(200, 160, 90, 200), width=2); hd.line([(650, 112), (830, 112)], fill=(200, 160, 90, 200), width=2)
for cx in (540,):
    hd.regular_polygon((cx, 112, 8), 4, rotation=45, fill=(230, 190, 110, 255))
hd.text((W/2, 128), "SURAH AL-HADID   •   57 : 28 – 29", font=FS, fill=(220, 205, 180, 220), anchor="ma")
TOPGRAD = np.clip(1 - np.arange(H, dtype=np.float32)/820, 0, 1)**1.4
BOTGRAD = np.clip((np.arange(H, dtype=np.float32)-1500)/420, 0, 1)

def smooth01(x): x = min(1, max(0, x)); return x*x*(3-2*x)

def frame(i):
    t = i/FPS; e = float(ENV[min(i, len(ENV)-1)])
    bg = cv2.imread(f"{D}/bg/f{i:05d}.jpg")[..., ::-1]
    bg = cv2.resize(bg, (W, H), interpolation=cv2.INTER_LANCZOS4)
    bg = cv2.GaussianBlur(bg, (0, 0), 1.3).astype(np.float32)/255
    bg = np.power(bg, 1.25)*0.95                                   # night grade
    lum = bg.mean(2, keepdims=True)
    bg = bg + (1-lum)*np.array([-0.01, 0.0, 0.07])*0.7            # moonlit blue shadows
    bg = bg*255
    bg *= (1-0.68*TOPGRAD)[:, None, None]
    bg *= (1-0.5*BOTGRAD)[:, None, None]
    # vignette
    bg *= VIG[..., None]
    canvas = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).convert("RGBA")
    ht = smooth01((t-0.3)/1.2)*smooth01((DUR-t)/1.5)
    if ht > 0:
        h_ = HEAD.copy(); h_.putalpha(h_.split()[3].point(lambda v: int(v*ht))); canvas.alpha_composite(h_, (0, 60))
    for seg in SEGS:
        f = smooth01((t-seg["t0"])/0.45)*smooth01((seg["t1"]-t)/0.45)
        if f <= 0: continue
        lay = Image.new("RGBA", (W, 640), (0, 0, 0, 0))
        nw = len(seg["words"]); ntot = len(seg["pos"])
        cur = max([k for k, s_ in enumerate(seg["starts"]) if s_ <= t + 0.05], default=-1)
        for k in range(ntot):
            x, y = seg["pos"][k]
            if k == nw: key = "g" if cur == nw-1 else "d"
            elif k == cur: key = "g"
            elif k < cur: key = "c"
            else: key = "d"
            if k == cur or (k == nw and cur == nw-1):
                pulse = 0.6 + 0.4*e
                gl = seg["glow"][k].copy(); gl.putalpha(gl.split()[3].point(lambda v, pulse=pulse: int(v*pulse)))
                lay.alpha_composite(gl, (int(x-20), int(y-0)))
            lay.alpha_composite(seg["spr"][key][k], (int(x-20), int(y)))
        lay.alpha_composite(seg["tr_img"], (0, seg["nl"]*112 + 105))
        lay.putalpha(lay.split()[3].point(lambda v, f=f: int(v*f)))
        canvas.alpha_composite(lay, (0, 245 + int(12*(1-f))))
    out = np.asarray(canvas.convert("RGB")).astype(np.float32)*smooth01(t/1.0)*smooth01((DUR-t)/1.2)
    return np.clip(out, 0, 255).astype(np.uint8).tobytes()

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = (1 - 0.45*np.clip(((xx-W/2)/(W*0.62))**2 + ((yy-H*0.55)/(H*0.7))**2, 0, 1)).astype(np.float32)

if __name__ == "__main__":
    if len(sys.argv) > 2:
        Image.frombytes("RGB", (W, H), frame(int(sys.argv[2]))).save(f"{D}/preview.png"); sys.exit()
    NF = int(DUR*FPS)
    n = min(NF, len([1 for _ in __import__("os").scandir(f"{D}/bg")]))
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                           "-i", "-", "-i", f"{S}/voice.wav", "-c:v", "libx264", "-preset", "slow", "-crf", "18",
                           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", f"{D}/final.mp4"], stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for b in pool.imap(frame, range(n), chunksize=2): ff.stdin.write(b)
    ff.stdin.close(); ff.wait()
