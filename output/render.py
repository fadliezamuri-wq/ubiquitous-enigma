import sys, wave, math, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from multiprocessing import Pool

S = sys.argv[1]
W, H, FPS = 1080, 1920, 30

# ---------- audio envelope ----------
with wave.open(f"{S}/voice.wav") as w:
    sr = w.getframerate()
    a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
DUR = len(a) / sr
NF = int(DUR * FPS)
hop = sr // FPS
rms = np.array([np.sqrt(np.mean(a[i*hop:(i+1)*hop]**2) + 1e-12) for i in range(NF)])
db = 20*np.log10(rms)
lo, hi = np.percentile(db, 10), np.percentile(db, 98)
env = np.clip((db-lo)/(hi-lo), 0, 1)
sm = np.zeros_like(env); v = 0
for i, e in enumerate(env):
    v = v + (e-v)*(0.45 if e > v else 0.08); sm[i] = v
ENV = sm

# ---------- static background (supersampled) ----------
def lerp(c1, c2, t): return tuple(int(c1[k]+(c2[k]-c1[k])*t) for k in range(3))

def background():
    SS = 2; w, h = W*SS, H*SS
    img = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(img)
    for y in range(h):
        t = y/h
        d.line([(0, y), (w, y)], fill=lerp((10, 16, 38), (28, 26, 48), t))
    cx = w//2
    # back wall
    d.rectangle([0, 0, w, int(h*0.66)], fill=(22, 28, 54))
    # columns of arches on sides
    for side in (-1, 1):
        for k in range(2):
            x0 = cx + side*(int(w*0.30) + k*int(w*0.17))
            aw, top, bot = int(w*0.07), int(h*0.22), int(h*0.66)
            d.rectangle([x0-aw, top+aw, x0+aw, bot], fill=(14, 18, 38))
            d.pieslice([x0-aw, top, x0+aw, top+2*aw], 180, 360, fill=(14, 18, 38))
            d.rectangle([x0-aw-14, bot-30, x0+aw+14, bot], fill=(40, 34, 40))
    # mihrab arch (pointed)
    mw, mt, mb = int(w*0.24), int(h*0.13), int(h*0.66)
    def pointed(x, top, bot, hw):
        pts = []
        for i in range(41):
            t = i/40; ang = math.pi*t
            px = x - hw*math.cos(ang)
            py = top + hw*1.15 - math.sin(ang)*hw*1.15 - (1-abs(math.cos(ang)))**3*hw*0.35
            pts.append((px, py))
        return [(x-hw, bot)] + pts + [(x+hw, bot)]
    d.polygon(pointed(cx, mt-30, mb, mw+34), fill=(120, 92, 46))
    d.polygon(pointed(cx, mt-12, mb, mw+14), fill=(52, 40, 30))
    d.polygon(pointed(cx, mt, mb, mw), fill=(8, 12, 30))
    # night sky in mihrab window with stars + crescent
    sky = Image.new("RGB", (w, h))
    sd = ImageDraw.Draw(sky)
    for y in range(mt-int(mw*0.6), mb):
        t = max(0,(y-mt)/(mb-mt))
        sd.line([(cx-mw, y), (cx+mw, y)], fill=lerp((8, 14, 40), (40, 52, 96), t))
    rng = np.random.default_rng(3)
    for _ in range(90):
        x = rng.uniform(cx-mw, cx+mw); y = rng.uniform(mt, mb*0.8); r = rng.uniform(1.5, 4)
        b = int(rng.uniform(150, 255)); sd.ellipse([x-r, y-r, x+r, y+r], fill=(b, b, min(255, b+20)))
    mx, my, mr = cx+int(mw*0.38), mt+int(mw*0.75), int(mw*0.22)
    sd.ellipse([mx-mr, my-mr, mx+mr, my+mr], fill=(255, 236, 180))
    sd.ellipse([mx-mr+mr*0.45, my-mr-mr*0.15, mx+mr+mr*0.45, my+mr-mr*0.15], fill=(14, 20, 50))
    mask = Image.new("L", (w, h)); ImageDraw.Draw(mask).polygon(pointed(cx, mt, mb, mw), fill=255)
    img.paste(sky, (0, 0), mask)
    # window lattice
    for i in range(1, 4):
        x = cx-mw+i*mw*2/4; d.line([(x, mt+mw*0.9), (x, mb)], fill=(90, 70, 40), width=6)
    d.line([(cx-mw, mb-int(h*0.12)), (cx+mw, mb-int(h*0.12))], fill=(90, 70, 40), width=6)
    # floor
    fy = int(h*0.66)
    for y in range(fy, h):
        t = (y-fy)/(h-fy)
        d.line([(0, y), (w, y)], fill=lerp((34, 30, 48), (16, 14, 24), t))
    # carpet rows (perspective lines)
    for k in range(1, 9):
        y = fy + (h-fy)*(k/9)**1.6
        d.line([(0, y), (w, y)], fill=(48, 38, 56), width=4)
    # sejadah (prayer mat) in perspective
    my0, my1 = int(h*0.70), int(h*0.97)
    tw, bw = int(w*0.17), int(w*0.30)
    mat = [(cx-tw, my0), (cx+tw, my0), (cx+bw, my1), (cx-bw, my1)]
    d.polygon(mat, fill=(150, 116, 52))
    inset = 16
    d.polygon([(cx-tw+inset, my0+inset), (cx+tw-inset, my0+inset), (cx+bw-inset*1.6, my1-inset), (cx-bw+inset*1.6, my1-inset)], fill=(110, 22, 34))
    d.polygon([(cx-tw+40, my0+40), (cx+tw-40, my0+40), (cx+bw-70, my1-50), (cx-bw+70, my1-50)], outline=(190, 150, 70), width=6)
    # small arch on mat top
    ax = [(cx-tw*0.55, my0+150), (cx-tw*0.55, my0+95), (cx, my0+48), (cx+tw*0.55, my0+95), (cx+tw*0.55, my0+150)]
    d.line(ax, fill=(190, 150, 70), width=6, joint="curve")
    return img.resize((W, H), Image.LANCZOS)

# ---------- figure seen from behind, standing in qiyam ----------
def figure():
    SS = 3; fw, fh = 520*SS, 1000*SS
    img = Image.new("RGBA", (fw, fh), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    s = SS; cx = fw//2
    robe = (236, 232, 222, 255); shade = (200, 196, 188, 255)
    # jubah body (trapezoid widening to hem)
    body = [(cx-120*s, 230*s), (cx+120*s, 230*s), (cx+150*s, 520*s), (cx+175*s, 960*s), (cx-175*s, 960*s), (cx-150*s, 520*s)]
    d.polygon(body, fill=robe)
    # shoulders
    d.ellipse([cx-150*s, 205*s, cx-40*s, 300*s], fill=robe)
    d.ellipse([cx+40*s, 205*s, cx+150*s, 300*s], fill=robe)
    # arms bent (folded in front), elbows out
    for sd in (-1, 1):
        arm = [(cx+sd*118*s, 240*s), (cx+sd*158*s, 260*s), (cx+sd*172*s, 400*s), (cx+sd*150*s, 470*s), (cx+sd*120*s, 470*s), (cx+sd*112*s, 300*s)]
        d.polygon(arm, fill=shade)
    # fold lines on robe
    for k, x in enumerate((-60, -10, 45, 95)):
        d.line([(cx+x*s, 520*s), (cx+(x*1.15)*s, 955*s)], fill=(214, 210, 200, 255), width=5*s)
    d.line([(cx, 245*s), (cx, 955*s)], fill=(218, 214, 204, 255), width=3*s)
    # feet hint
    d.ellipse([cx-120*s, 945*s, cx-40*s, 985*s], fill=(150, 112, 88, 255))
    d.ellipse([cx+40*s, 945*s, cx+120*s, 985*s], fill=(150, 112, 88, 255))
    d.polygon(body[3:5] + [(cx-175*s, 960*s)], fill=robe)
    d.rectangle([cx-176*s, 930*s, cx+176*s, 962*s], fill=robe)
    # neck + head (back), kopiah
    d.rounded_rectangle([cx-34*s, 160*s, cx+34*s, 240*s], radius=20*s, fill=(150, 108, 82, 255))
    d.ellipse([cx-78*s, 40*s, cx+78*s, 210*s], fill=(30, 22, 20, 255))  # hair
    d.ellipse([cx-86*s, 105*s, cx-62*s, 150*s], fill=(140, 100, 76, 255))  # ears
    d.ellipse([cx+62*s, 105*s, cx+86*s, 150*s], fill=(140, 100, 76, 255))
    d.chord([cx-80*s, 30*s, cx+80*s, 170*s], 180, 360, fill=(248, 246, 240, 255))  # kopiah
    d.rectangle([cx-80*s, 96*s, cx+80*s, 112*s], fill=(248, 246, 240, 255))
    for k in range(5):
        d.line([(cx-70*s, (52+k*12)*s), (cx+70*s, (52+k*12)*s)], fill=(222, 220, 210, 255), width=2*s)
    # collar
    d.arc([cx-60*s, 200*s, cx+60*s, 270*s], 200, 340, fill=(214, 210, 200, 255), width=6*s)
    return img.resize((int(fw/SS*0.86), int(fh/SS*0.86)), Image.LANCZOS)

BG = np.asarray(background()).astype(np.float32)
FIG = figure()
FIG_GLOW_BASE = Image.new("RGBA", FIG.size, (255, 214, 140, 0))
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
CX = W/2

def radial(x, y, r):
    return np.exp(-(((XX-x)**2+(YY-y)**2)/(2*r*r)))

# precomputed light fields
MIHRAB_GLOW = radial(CX, H*0.42, 260)
RAYS = np.clip(1 - np.abs((XX-CX) - (YY-H*0.30)*0.0)/ (230 + (YY-H*0.3).clip(0)*0.55), 0, 1) * ((YY > H*0.3) & (YY < H*0.95))
RAYS = RAYS.astype(np.float32) * np.clip((H*0.98-YY)/(H*0.6), 0, 1)
LANTERNS = [(CX-330, 300), (CX+330, 300), (CX-150, 210), (CX+150, 210)]


# ---------- Quran text overlay (Al-Hadid 57:28-29, text from quran-json) ----------
import json
from PIL import ImageFont
_q = json.load(open(f"{S}/npm/qj/package/dist/quran.json"))[56]["verses"]
OPEN = str.maketrans({"\u0657": "\u08F0", "\u065E": "\u08F1", "\u0656": "\u08F2"})  # open tanween -> Amiri Quran codepoints
A28, A29 = _q[27]["text"].translate(OPEN).split(), _q[28]["text"].translate(OPEN).split()
def j(ws): return " ".join(ws)
i28 = 11; i29 = 11; k29 = len(A29)-4
SEGS = [
 (2.6, 19.9, j(A28[:i28]), "Wahai orang-orang yang beriman! Bertakwalah kepada Allah dan berimanlah kepada Rasul-Nya, nescaya Allah memberikan kepadamu dua bahagian daripada rahmat-Nya,"),
 (19.9, 31.9, j(A28[i28:]) + " ۝٢٨", "dan menjadikan untukmu cahaya yang dengannya kamu berjalan, serta Dia mengampunimu. Dan Allah Maha Pengampun, Maha Penyayang."),
 (32.3, 42.1, j(A29[:i29]), "supaya Ahli Kitab mengetahui bahawa mereka tidak berkuasa sedikit pun atas kurnia Allah,"),
 (42.1, 51.6, j(A29[i29:k29]), "dan bahawa kurnia itu di tangan Allah; Dia memberikannya kepada sesiapa yang Dia kehendaki."),
 (52.3, 99.0, j(A29[k29:]) + " ۝٢٩", "Dan Allah mempunyai kurnia yang besar."),
]
FA = ImageFont.truetype(f"{S}/npm/font/package/files/amiri-quran-arabic-400-normal.woff", 66, layout_engine=ImageFont.Layout.RAQM)
FT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 30)
FH = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf", 28)
def wrap(words, font, maxw, rtl=False):
    lines, cur = [], []
    for w_ in words:
        t_ = " ".join(cur+[w_])
        if cur and font.getlength(t_, **({"direction": "rtl"} if rtl else {})) > maxw: lines.append(" ".join(cur)); cur = [w_]
        else: cur.append(w_)
    return lines + [" ".join(cur)]
def text_card(ar, tr):
    im = Image.new("RGBA", (W, 560), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    y = 0
    for ln in wrap(ar.split(), FA, 960, True):
        d.text((W/2, y), ln, font=FA, fill=(255, 238, 200, 255), anchor="ma", direction="rtl"); y += 118
    y += 44
    for ln in wrap(tr.split(), FT, 900):
        d.text((W/2, y), ln, font=FT, fill=(225, 225, 235, 235), anchor="ma"); y += 42
    sh = im.split()[3].filter(ImageFilter.GaussianBlur(6)).point(lambda v: int(v*0.8))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0)); out.putalpha(sh)
    return Image.alpha_composite(out, im)
CARDS = [text_card(a_, t_) for _, _, a_, t_ in SEGS]
HEAD = Image.new("RGBA", (W, 60), (0, 0, 0, 0))
ImageDraw.Draw(HEAD).text((W/2, 10), "Surah Al-Hadid  •  57 : 28–29", font=FH, fill=(214, 176, 100, 230), anchor="ma")
TOPSHADE = np.clip(1.25 - YY/720, 0, 1)**1.1

rng = np.random.default_rng(7)
NP = 70
P0 = np.c_[rng.uniform(CX-300, CX+300, NP), rng.uniform(300, 1800, NP)]
PV = rng.uniform(8, 30, NP); PPH = rng.uniform(0, 6.28, NP); PR = rng.uniform(1.5, 4, NP)

def frame(i):
    t = i/FPS; e = float(ENV[i])
    img = BG.copy()
    warm = np.array([255, 196, 110], np.float32)
    # mihrab + ray glow pulse with voice
    light = MIHRAB_GLOW*(0.10+0.32*e) + RAYS*(0.05+0.12*e)
    img += light[..., None]*warm*0.9
    # lanterns (swaying)
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    for k, (lx, ly) in enumerate(LANTERNS):
        sw = math.sin(t*0.9+k)*6
        d.line([(lx, 0), (lx+sw, ly-40)], fill=(120, 100, 70, 255), width=3)
        d.polygon([(lx+sw-22, ly-40), (lx+sw+22, ly-40), (lx+sw+30, ly+10), (lx+sw, ly+50), (lx+sw-30, ly+10)], fill=(240, 180, 80, 255))
        g = radial(lx+sw, ly, 70)*(0.35+0.35*e+0.05*math.sin(t*3+k))
        img += g[..., None]*warm*0.8
    # dust particles drifting up
    for j in range(NP):
        y = (P0[j, 1] - PV[j]*t*(1+e)) % 1500 + 300
        x = P0[j, 0] + 20*math.sin(t*0.5+PPH[j])
        al = int(255*min(1, 0.25+0.7*e)*(0.5+0.5*math.sin(t*1.5+PPH[j])))
        r = PR[j]; d.ellipse([x-r, y-r, x+r, y+r], fill=(255, 230, 170, al))
    base = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert("RGBA")
    base = Image.alpha_composite(base, ov)
    # figure: breathing + very gentle sway
    br = 1 + 0.006*math.sin(t*2*math.pi/5.0)
    fig = FIG.resize((FIG.width, int(FIG.height*br)), Image.BICUBIC)
    fig = fig.rotate(0.4*math.sin(t*2*math.pi/9), resample=Image.BICUBIC, center=(fig.width/2, fig.height))
    fx, fy = int(CX-fig.width/2), int(H*0.945 - fig.height)
    # rim glow around figure from voice
    a = fig.split()[3].filter(ImageFilter.GaussianBlur(22))
    glow = Image.new("RGBA", fig.size, (255, 210, 130, 0)); glow.putalpha(a.point(lambda v: int(v*(0.25+0.6*e))))
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    layer.paste(glow, (fx, fy), glow)
    base = Image.alpha_composite(base, layer)
    # soft shadow on mat
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([CX-200, H*0.925, CX+200, H*0.965], fill=(0, 0, 0, 120))
    base = Image.alpha_composite(base, sh.filter(ImageFilter.GaussianBlur(12)))
    base.paste(fig, (fx, fy), fig)
    # warm backlight tint on figure edges
    out = np.asarray(base.convert("RGB")).astype(np.float32)
    # vignette + fade in/out
    vig = 1 - 0.55*np.clip(((XX-CX)/W*1.3)**2 + ((YY-H*0.5)/H*1.1)**2, 0, 1)
    fade = min(1, t/1.5, (DUR-t)/2.0)
    out = out*vig[..., None]*(1-0.82*TOPSHADE[..., None])*max(0, fade)
    res = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).convert("RGBA")
    tl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    hf = max(0, min(1, (t-1.0)/1.0, (DUR-t)/1.5))
    tl.paste(HEAD, (0, 70)); 
    for k_, (a0, a1, _, _) in enumerate(SEGS):
        f_ = min((t-a0)/0.6, (min(a1, DUR-0.3)-t)/0.6, 1)
        if f_ > 0:
            c = CARDS[k_].copy(); c.putalpha(c.split()[3].point(lambda v, f_=f_: int(v*f_)))
            tl.alpha_composite(c, (0, 150))
    tl.putalpha(tl.split()[3].point(lambda v: int(v*hf)) if hf < 1 else tl.split()[3])
    res = Image.alpha_composite(res, tl)
    return res.convert("RGB").tobytes()

if __name__ == "__main__":
    lim = int(sys.argv[2]) if len(sys.argv) > 2 else NF
    if lim < 0:  # preview single frame
        Image.frombytes("RGB", (W, H), frame(-lim)).save(f"{S}/preview.png"); sys.exit()
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                           "-i", "-", "-i", f"{S}/voice.wav", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", f"{S}/out.mp4"], stdin=subprocess.PIPE)
    with Pool(4) as p:
        for k, b in enumerate(p.imap(frame, range(lim), chunksize=4)):
            ff.stdin.write(b)
            if k % 300 == 0: print(k, flush=True)
    ff.stdin.close(); ff.wait()
