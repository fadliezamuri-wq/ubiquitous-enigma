"""Flat-illustration nasyid video: faceless girl in hijab reading a mushaf on a mountain top at golden hour.
usage: render10.py <scratch> [preview_frame]"""
import sys, math, subprocess, wave, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from multiprocessing import Pool
S = sys.argv[1]; W, H, FPS, SS = 1080, 1920, 30, 2
D = f"{S}/w2"; AUDIO = f"{D}/voice.wav"
with wave.open(AUDIO) as w: DUR = w.getnframes()/w.getframerate()
NF = int(DUR*FPS)

L = {1: ("ذُقْتُ وَلَنْ أَتَخَلَّى عَنْ مِيلَادِي الْمَبْرُورْ", "Dzuqtu walan atakholla 'an miladil mabrur",
         "Telah kurasai (manisnya), takkan kutinggalkan kelahiran baharuku yang diberkati"),
     2: ("سَجِّلْ تَارِيخَ وُجُودِي مِنْ بَعْدِ حَيَاةِ الْبُورْ", "Sajjil tarikha wujudi min ba'di hayatil bur",
         "Catatlah sejarah hidupku, selepas hari-hari yang gersang"),
     3: ("حِينَ الْقُرْآنُ تَجَلَّى سُلْطَانٌ لِلنَّفْسِ تَوَلَّى", "Hinal Qur'anu tajalla, sulthanun linnafsi tawalla",
         "Ketika Al-Quran bersinar, ia menjadi raja yang memimpin jiwa")}
CUES = [(0.5, 6.0, 1), (6.0, 12.0, 2), (12.0, 18.0, 1), (18.0, 24.0, 2), (24.0, 36.0, 3),
        (36.5, 42.8, 1), (42.8, 48.6, 2), (48.6, min(DUR-1.0, 57.0), 3)]

rng = np.random.default_rng(3)
def ridge(n, base, amp, rough=0.55, seed=0):
    r = np.random.default_rng(seed); y = np.zeros(n); a = amp; f = 2
    while f < n/4:
        pts = r.uniform(-1, 1, f+2); y += a*np.interp(np.linspace(0, f, n), np.arange(f+2), pts); a *= rough; f *= 2
    return base + y

# ---------------- landscape layers (wider than the frame for parallax) ----------------
PW = W + 240
yy = np.linspace(0, 1, H)[:, None]
sky_c = [(0.0, (46, 62, 124)), (0.35, (122, 110, 170)), (0.55, (240, 160, 150)), (0.68, (255, 206, 150)), (1.0, (255, 226, 170))]
sky = np.zeros((H, PW, 3), np.float32)
for (y0, c0), (y1, c1) in zip(sky_c, sky_c[1:]):
    m = ((yy >= y0) & (yy <= y1)).astype(np.float32); f = np.clip((yy-y0)/(y1-y0), 0, 1)
    sky += m[..., None]*(np.array(c0) + (np.array(c1)-np.array(c0))*f[..., None])
X, Y = np.meshgrid(np.arange(PW), np.arange(H)); SUN = (PW*0.62, H*0.62)
g = np.exp(-((X-SUN[0])**2 + (Y-SUN[1])**2)/(2*260**2)); sky += g[..., None]*np.array([255, 220, 160])*0.55
sky = np.clip(sky, 0, 255)
d0 = Image.fromarray(sky.astype(np.uint8)).convert("RGBA"); dd = ImageDraw.Draw(d0)
dd.ellipse([SUN[0]-70, SUN[1]-70, SUN[0]+70, SUN[1]+70], fill=(255, 244, 210, 255))
for k in range(140):  # stars at the top
    x, y = rng.uniform(0, PW), rng.uniform(0, H*0.28); r = rng.uniform(0.8, 2.2)
    dd.ellipse([x-r, y-r, x+r, y+r], fill=(255, 255, 255, int(rng.uniform(60, 200)*(1-y/(H*0.3)))))
SKY = d0

def mountain(base, amp, col, seed, snow=False, mist=True, trees=0):
    im = Image.new("RGBA", (PW, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    r = ridge(PW, base, amp, seed=seed); pts = [(x, r[x]) for x in range(PW)]
    d.polygon(pts + [(PW, H), (0, H)], fill=col + (255,))
    if snow:
        top = r.min()
        for x in range(PW):
            if r[x] < top + amp*0.35: d.line([(x, r[x]), (x, r[x] + (top + amp*0.35 - r[x])*0.8)], fill=(250, 244, 250, 255))
    lit = tuple(min(255, int(c*1.18)) for c in col) + (255,)   # sunlit left faces
    for x in range(1, PW, 1):
        if r[x] < r[x-1] - 0.3: d.line([(x, r[x]), (x, r[x]+60)], fill=lit)
    rr = np.random.default_rng(seed+9)
    for k in range(trees):
        x = rr.uniform(0, PW); y = r[int(x)] + rr.uniform(10, 120); h = rr.uniform(40, 90); tc = tuple(int(c*0.75) for c in col) + (255,)
        d.polygon([(x, y-h), (x-h*0.28, y), (x+h*0.28, y)], fill=tc)
    if mist:
        a = np.zeros((H, PW), np.float32); yb = int(r.mean()+amp*0.6)
        a += np.exp(-((np.arange(H)-yb)/90.0)**2)[:, None]*0.5
        m = Image.fromarray((a*255).astype(np.uint8)); mi = Image.new("RGBA", (PW, H), (255, 236, 230, 0)); mi.putalpha(m)
        im = Image.alpha_composite(im, mi)
    return im
LAYERS = [(mountain(1060, 260, (176, 150, 196), 1, snow=True), 0.25),
          (mountain(1200, 200, (138, 118, 172), 2, trees=0), 0.45),
          (mountain(1330, 150, (98, 92, 146), 3, trees=60), 0.7),
          (mountain(1460, 110, (66, 74, 118), 4, trees=90, mist=False), 1.0)]
# meadow hilltop in the foreground
MEADOW = Image.new("RGBA", (PW, H), (0, 0, 0, 0)); md = ImageDraw.Draw(MEADOW)
mr = ridge(PW, 1560, 40, seed=7)
md.polygon([(x, mr[x]) for x in range(PW)] + [(PW, H), (0, H)], fill=(104, 150, 92, 255))
md.polygon([(x, mr[x]+8) for x in range(PW)] + [(PW, H), (0, H)], fill=(92, 138, 84, 255))
for k in range(900):
    x = rng.uniform(0, PW); y = rng.uniform(mr[int(min(PW-1, x))]+10, H); h = rng.uniform(8, 22)
    md.line([(x, y), (x+rng.uniform(-4, 4), y-h)], fill=(70, 118, 70, 255), width=2)
for k in range(160):
    x = rng.uniform(0, PW); y = rng.uniform(mr[int(min(PW-1, x))]+20, H); r = rng.uniform(3, 7)
    c = [(255, 255, 255), (255, 214, 120), (246, 160, 190), (200, 180, 255)][k % 4]
    md.ellipse([x-r, y-r, x+r, y+r], fill=c + (255,)); md.ellipse([x-1.5, y-1.5, x+1.5, y+1.5], fill=(255, 200, 80, 255))

def cloud(wc, hc, seed):
    r = np.random.default_rng(seed); im = Image.new("RGBA", (wc, hc), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for k in range(9):
        cx = r.uniform(0.3, 0.7)*wc; cy = r.uniform(0.5, 0.62)*hc; rx = r.uniform(0.1, 0.2)*wc; ry = r.uniform(0.12, 0.25)*hc
        d.ellipse([cx-rx, cy-ry, cx+rx, cy+ry], fill=(255, 236, 232, 210))
    return im.filter(ImageFilter.GaussianBlur(8))
CLOUDS = [(cloud(520, 300, k), rng.uniform(-200, W), rng.uniform(250, 900), rng.uniform(6, 16)) for k in range(6)]

# ---------------- the girl (faceless, hijab, reading a mushaf) ----------------
INK = (60, 50, 60, 255); SKIN = (236, 190, 150, 255); SKIN_SH = (218, 168, 128, 255)
def girl():
    s = SS; im = Image.new("RGBA", (1000*s, 1200*s), (0, 0, 0, 0)); d = ImageDraw.Draw(im); S_ = lambda *p: [v*s for v in p]; lw = 5*s
    dress, dress_sh = (186, 160, 214, 255), (166, 140, 196, 255)
    hij, hij_sh = (214, 222, 240, 255), (190, 200, 226, 255)
    d.rounded_rectangle(S_(170, 640, 830, 1300), radius=230*s, fill=dress, outline=INK, width=lw)
    d.polygon(S_(700, 700, 826, 860, 826, 1200, 720, 1200), fill=dress_sh)
    # hijab: drape over shoulders + frame around the face
    d.polygon(S_(250, 520, 750, 520, 820, 860, 500, 920, 180, 860), fill=hij, outline=INK, width=lw)
    d.polygon(S_(560, 600, 790, 840, 640, 880), fill=hij_sh)
    d.ellipse(S_(300, 150, 700, 640), fill=hij, outline=INK, width=lw)
    d.ellipse(S_(375, 240, 625, 560), fill=SKIN, outline=INK, width=lw)
    d.arc(S_(360, 220, 640, 580), 200, 340, fill=hij_sh, width=10*s)
    # mushaf held open in both hands
    d.polygon(S_(300, 900, 500, 930, 500, 1060, 300, 1030), fill=(40, 110, 82, 255), outline=INK, width=lw)
    d.polygon(S_(700, 900, 500, 930, 500, 1060, 700, 1030), fill=(40, 110, 82, 255), outline=INK, width=lw)
    d.polygon(S_(312, 884, 500, 912, 500, 1040, 312, 1012), fill=(252, 246, 228, 255), outline=INK, width=4*s)
    d.polygon(S_(688, 884, 500, 912, 500, 1040, 688, 1012), fill=(248, 240, 220, 255), outline=INK, width=4*s)
    for k in range(6):
        y = 912 + k*19
        d.line(S_(330, y - 4 + k*0.0, 485, y + 22), fill=(150, 140, 120, 255), width=2*s)
        d.line(S_(515, y + 22, 670, y - 4), fill=(150, 140, 120, 255), width=2*s)
    for x0 in (262, 668):
        d.ellipse(S_(x0, 960, x0+70, 1050), fill=SKIN, outline=INK, width=lw)
    return im.resize((1000, 1200), Image.LANCZOS)
GIRL = girl()

# ---------------- text ----------------
FA = ImageFont.truetype(f"{S}/npm/font/package/files/amiri-quran-arabic-400-normal.woff", 70, layout_engine=ImageFont.Layout.RAQM)
FL = ImageFont.truetype("/usr/share/fonts/opentype/inter/InterDisplay-MediumItalic.otf", 38)
FT = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Bold.otf", 36)
FTI = ImageFont.truetype("/usr/share/fonts/opentype/inter/InterDisplay-MediumItalic.otf", 60)
def shadowed(im, r=6, k=2.4, col=(30, 20, 40)):
    al = im.split()[3].filter(ImageFilter.GaussianBlur(r)).point(lambda v: min(255, int(v*k)))
    sh = Image.new("RGBA", im.size, col + (0,)); sh.putalpha(al); return Image.alpha_composite(sh, im)
def wrap(txt, font, maxw, **kw):
    out, line = [], ""
    for wd in txt.split():
        if line and font.getlength(line+" "+wd, **kw) > maxw: out.append(line); line = wd
        else: line = (line+" "+wd).strip()
    return out + [line]
def card(k, col):
    ar, lat, ms = L[k]; im = Image.new("RGBA", (W, 600), (0, 0, 0, 0)); d = ImageDraw.Draw(im); y = 20
    for ln in wrap(ar, FA, 880, direction="rtl"):
        d.text((W/2, y), ln, font=FA, fill=col, anchor="ma", direction="rtl"); y += 125
    y += 45; d.text((W/2, y), lat, font=FL, fill=(255, 236, 200, 255), anchor="ma"); y += 62
    for ln in wrap(ms, FT, 860): d.text((W/2, y), ln, font=FT, fill=(255, 255, 255, 255), anchor="ma"); y += 46
    return shadowed(im)
CARDS = {k: (card(k, (255, 255, 255, 255)), card(k, (255, 206, 90, 255))) for k in L}
TITLE = Image.new("RGBA", (W, 200), (0, 0, 0, 0)); td = ImageDraw.Draw(TITLE)
td.text((W/2, 10), "Nasyid Cinta Al-Quran", font=FTI, fill=(255, 255, 255, 255), anchor="ma")
td.text((W/2, 90), "Dzuqtu Walan Atakholla", font=FL, fill=(255, 232, 200, 255), anchor="ma")
TITLE = shadowed(TITLE, 5, 1.8)
def smooth01(x): x = min(1, max(0, x)); return x*x*(3-2*x)

def frame(i):
    t = i/FPS; u = t/DUR; pan = 200*u
    c = SKY.crop((int(pan*0.1), 0, int(pan*0.1)+W, H))
    for im, x0, y0, sp in CLOUDS:
        x = (x0 + sp*t) % (W+500) - 450; c.alpha_composite(im, (int(x), int(y0)))
    for im, par in LAYERS:
        c.alpha_composite(im.crop((int(pan*par), 0, int(pan*par)+W, H)))
    for k in range(5):   # birds gliding
        bx = (120 + k*70 + 38*t) % (W+300) - 150; by = 640 + 30*k + 12*math.sin(t*0.8+k); fl = 10*math.sin(t*6+k)
        ImageDraw.Draw(c).line([(bx-16, by-fl), (bx, by), (bx+16, by-fl)], fill=(60, 50, 80, 255), width=3, joint="curve")
    c.alpha_composite(MEADOW.crop((int(pan*1.2), 0, int(pan*1.2)+W, H)))
    br = math.sin(2*math.pi*t/4.8); sc = 0.86*(1+0.004*br)
    g = GIRL.resize((int(1000*sc), int(1200*sc)), Image.BICUBIC).rotate(0.6*math.sin(2*math.pi*t/8), resample=Image.BICUBIC, center=(500*sc, 1200*sc))
    c.alpha_composite(g, (int(W/2 - 500*sc), int(H - 1200*sc + 40 - 4*br)))
    # warm light motes
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov); r_ = np.random.default_rng(11)
    for k in range(40):
        x = (r_.uniform(0, W) + 12*math.sin(t*0.5+k)) % W; y = (r_.uniform(0, H) - 18*t*r_.uniform(0.5, 1.5)) % H; r = r_.uniform(2, 5)
        od.ellipse([x-r, y-r, x+r, y+r], fill=(255, 230, 170, int(90+60*math.sin(t*2+k))))
    c.alpha_composite(ov.filter(ImageFilter.GaussianBlur(1.5)))
    c.alpha_composite(TITLE, (0, 200))
    for t0, t1, k in CUES:
        f = smooth01((t-t0)/0.4)*smooth01((t1-t)/0.4)
        if f <= 0: continue
        hi = smooth01((t-t0-0.3)/0.6)
        base, gold = CARDS[k]
        lay = Image.blend(base, gold, hi*0.85)
        lay.putalpha(lay.split()[3].point(lambda v, f=f: int(v*f)))
        c.alpha_composite(lay, (0, int(430 + 14*(1-f))))
    out = np.asarray(c.convert("RGB")).astype(np.float32)*(0.2+0.8*smooth01(t/1.0))*(0.2+0.8*smooth01((DUR-t)/1.2))
    return np.clip(out, 0, 255).astype(np.uint8).tobytes()

if __name__ == "__main__":
    if len(sys.argv) > 2:
        Image.frombytes("RGB", (W, H), frame(int(sys.argv[2]))).save(f"{D}/preview.png"); sys.exit()
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                           "-i", "-", "-i", AUDIO, "-c:v", "libx264", "-preset", "medium", "-crf", "19",
                           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", f"{D}/final.mp4"], stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for b in pool.imap(frame, range(NF), chunksize=4): ff.stdin.write(b)
    ff.stdin.close(); ff.wait()
