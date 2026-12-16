"""Flat-illustration remake of the zikir video: boy in white serban singing into a
microphone, friends seated behind, mosque at night. usage: render4.py <scratch> [-sec]"""
import sys, wave, math, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from multiprocessing import Pool

S = sys.argv[1]; A = f"{S}/v3"
W, H, FPS, SS = 1080, 1920, 30, 2

# ---------- audio ----------
with wave.open(f"{A}/voice.wav") as w:
    sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
DUR = len(a)/sr; NF = int(DUR*FPS); hop = sr//FPS
db = 20*np.log10(np.array([np.sqrt(np.mean(a[i*hop:(i+1)*hop]**2)+1e-12) for i in range(NF)]))
lo, hi = np.percentile(db, 8), np.percentile(db, 97)
env = np.clip((db-lo)/(hi-lo), 0, 1)
ENV = np.zeros_like(env); MOUTH = np.zeros_like(env); v = m = 0
for i, e in enumerate(env):
    v += (e-v)*(0.4 if e > v else 0.06); ENV[i] = v
    m += (e-m)*(0.6 if e > m else 0.3); MOUTH[i] = m

def sc(*p): return [c*SS for c in p]
SKIN, SKIN_SH = (226, 182, 146), (200, 154, 120)
WHITE, WHITE_SH, WHITE_SH2 = (240, 244, 250), (206, 218, 234), (180, 196, 218)

# ---------- background ----------
def background():
    img = Image.new("RGB", (W*SS, H*SS)); d = ImageDraw.Draw(img)
    for y in range(H*SS):
        t = y/(H*SS)
        c = tuple(int(x) for x in np.array((14, 20, 44))*(1-t)+np.array((24, 26, 46))*t)
        d.line([(0, y), (W*SS, y)], fill=c)
    for x0, x1, y0, y1 in [(40, 250, 560, 760), (830, 1040, 520, 720)]:          # glowing windows
        d.rectangle(sc(x0-10, y0-10, x1+10, y1+10), fill=(40, 52, 80))
        d.rectangle(sc(x0, y0, x1, y1), fill=(150, 215, 235))
        d.line(sc((x0+x1)/2, y0, (x0+x1)/2, y1), fill=(90, 140, 170), width=6*SS)
        d.line(sc(x0, (y0+y1)/2, x1, (y0+y1)/2), fill=(90, 140, 170), width=6*SS)
    for x in (300, 760):                                                         # wooden pillars
        d.rectangle(sc(x-45, 0, x+45, 1250), fill=(92, 48, 34)); d.rectangle(sc(x-45, 0, x-25, 1250), fill=(120, 66, 44))
    for x in (930, 960):                                                         # green light strips
        d.rectangle(sc(x, 150, x+10, 460), fill=(60, 170, 110))
    d.rectangle(sc(0, 1180, W, H), fill=(70, 40, 44))                            # carpet
    rng = np.random.default_rng(5)
    for _ in range(500):
        x, y = rng.uniform(0, W), rng.uniform(1190, H); r = rng.uniform(4, 12)
        d.ellipse(sc(x-r, y-r*0.5, x+r, y+r*0.5), fill=[(120, 60, 60), (60, 90, 70), (150, 120, 80)][rng.integers(3)])
    img = img.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(5))   # depth of field
    return img

LAMPS = [(70, 150, 1.0), (370, 130, 0.8), (930, 70, 0.9), (330, 300, 0.7), (680, 330, 0.6)]

def small_boy(face_dir=0):
    img = Image.new("RGBA", (300*SS, 520*SS), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.ellipse(sc(10, 250, 290, 640), fill=WHITE_SH)                              # robe
    d.ellipse(sc(85, 90, 215, 250), fill=SKIN_SH)                                 # face
    d.ellipse(sc(70, 20, 230, 150), fill=WHITE); d.rectangle(sc(72, 85, 228, 125), fill=WHITE)  # serban
    d.arc(sc(78, 40, 222, 130), 200, 340, fill=WHITE_SH2, width=4*SS)
    for sd in (-1, 1):
        d.arc(sc(150+sd*30-14+face_dir, 168, 150+sd*30+14+face_dir, 184), 20, 160, fill=(60, 40, 34), width=3*SS)
    d.arc(sc(138+face_dir, 205, 162+face_dir, 222), 20, 160, fill=(150, 80, 70), width=3*SS)
    return img.resize((300, 520), Image.LANCZOS)

BACK_BOYS = [(-40, 800, 0.95, 6), (170, 860, 0.8, -4), (640, 820, 0.9, 5), (850, 790, 1.0, -6), (420, 900, 0.7, 0)]

# ---------- main boy ----------
def body_sprite():
    img = Image.new("RGBA", (W*SS, H*SS), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.rounded_rectangle(sc(170, 1060, 960, 2100), radius=220*SS, fill=WHITE)         # torso
    d.polygon(sc(600, 1100, 940, 1250, 960, 1920, 680, 1920), fill=WHITE_SH)        # side shade
    d.rounded_rectangle(sc(505, 880, 625, 1040), radius=40*SS, fill=SKIN_SH)            # neck
    d.rounded_rectangle(sc(450, 975, 690, 1075), radius=26*SS, fill=WHITE)              # stand collar
    d.arc(sc(450, 975, 690, 1075), 20, 160, fill=WHITE_SH2, width=5*SS)
    for k in range(2):                                                                  # collar button tabs
        d.rounded_rectangle(sc(585, 1010+k*28, 625, 1030+k*28), radius=6*SS, fill=(150, 160, 175), outline=(110, 120, 135), width=3*SS)
    d.line(sc(575, 1075, 575, 1920), fill=WHITE_SH2, width=5*SS)                         # placket
    for y in (1230, 1450, 1670): d.rounded_rectangle(sc(588, y, 616, y+16), radius=4*SS, fill=(150, 160, 175))
    d.rounded_rectangle(sc(660, 1420, 860, 1600), radius=10*SS, outline=WHITE_SH2, width=4*SS)   # pocket
    return img.resize((W, H), Image.LANCZOS)

def arm_mic_sprite():
    img = Image.new("RGBA", (W*SS, H*SS), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.polygon(sc(140, 1180, 330, 1120, 440, 1290, 420, 1420, 250, 1600, 120, 1560), fill=WHITE_SH)  # sleeve
    d.ellipse(sc(120, 1440, 290, 1640), fill=WHITE_SH)
    # microphone (angled up to the mouth)
    d.line(sc(300, 1340, 470, 1000), fill=(26, 26, 32), width=58*SS)
    d.ellipse(sc(271, 1311, 329, 1369), fill=(26, 26, 32))
    d.ellipse(sc(415, 905, 545, 1035), fill=(34, 34, 42))
    d.ellipse(sc(430, 918, 530, 1000), fill=(56, 56, 66))
    for k in range(5): d.line(sc(432+k*20, 925, 432+k*20, 1025), fill=(28, 28, 36), width=3*SS)
    d.ellipse(sc(330, 1120, 470, 1250), fill=SKIN)                                         # hand
    for k in range(3): d.arc(sc(340, 1130+k*30, 460, 1190+k*30), 200, 330, fill=SKIN_SH, width=4*SS)
    d.ellipse(sc(415, 1112, 470, 1160), fill=SKIN)                                         # thumb
    return img.resize((W, H), Image.LANCZOS)

HB = (360, 380, 780, 1000)   # head box
def head_base():
    x0, y0 = HB[0], HB[1]
    img = Image.new("RGBA", ((HB[2]-x0)*SS, (HB[3]-y0)*SS), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    s = lambda *p: [(c-(x0 if k % 2 == 0 else y0))*SS for k, c in enumerate(p)]
    d.ellipse(s(690, 700, 742, 810), fill=SKIN_SH)                                         # ear
    d.ellipse(s(425, 580, 715, 950), fill=SKIN)                                            # face
    d.ellipse(s(440, 600, 470, 700), fill=(30, 24, 22)); d.ellipse(s(668, 600, 702, 720), fill=(30, 24, 22))  # hair at temples
    HAIR, HAIR2 = (26, 22, 22), (58, 48, 46)
    d.chord(s(420, 522, 720, 800), 180, 360, fill=HAIR)                                     # short neat hair (no serban)
    pts = [(422, 690), (440, 668), (480, 652), (540, 642), (600, 638), (655, 632), (700, 640), (712, 655),
           (712, 610), (720, 640), (716, 600), (424, 600), (420, 640)]
    d.polygon(s(*[c for p in pts for c in p]), fill=HAIR)                                   # side-swept fringe
    d.polygon(s(424, 640, 450, 640, 446, 730, 430, 728), fill=HAIR)                          # sideburns
    d.polygon(s(690, 640, 716, 640, 710, 728, 694, 730), fill=HAIR)
    for k in range(4): d.arc(s(470+k*40, 540, 700+k*10, 700), 200, 262, fill=HAIR2, width=4*SS)  # strands
    d.line(s(560, 760, 548, 815, 566, 822), fill=SKIN_SH, width=5*SS, joint="curve")      # nose
    for cx, sd in ((505, -1), (625, 1)):                                                   # eyebrows
        d.line(s(cx-40, 712, cx, 702, cx+38, 708), fill=(50, 36, 30), width=7*SS, joint="curve")
    return img

BG = background(); BODY = body_sprite(); ARM = arm_mic_sprite(); HEAD0 = head_base(); SBOY = small_boy()
SBOYS = [SBOY.resize((int(300*s_), int(520*s_)), Image.LANCZOS) for (_, _, s_, _) in BACK_BOYS]

def draw_head(t, i):
    img = HEAD0.copy(); d = ImageDraw.Draw(img); x0, y0 = HB[0], HB[1]
    s = lambda *p: [(c-(x0 if k % 2 == 0 else y0))*SS for k, c in enumerate(p)]
    e = float(ENV[i])
    closed = (t % 5.1) < 0.14 or (t > 65 and (t % 7) > 3.5) or (math.sin(t*0.37) > 0.82)
    for cx in (505, 625):
        ey = 752
        if closed:
            d.arc(s(cx-30, ey-14, cx+30, ey+12), 15, 165, fill=(46, 30, 26), width=6*SS)
        else:
            d.chord(s(cx-30, ey-14, cx+30, ey+14), 0, 360, fill=(250, 248, 244))
            d.ellipse(s(cx-14, ey-10, cx+14, ey+14), fill=(44, 28, 22))
            d.ellipse(s(cx-5, ey-6, cx+3, ey+2), fill=(240, 240, 240))
            d.rectangle(s(cx-32, ey-20, cx+32, ey-7), fill=SKIN)
            d.line(s(cx-31, ey-4, cx, ey-9, cx+31, ey-4), fill=(46, 30, 26), width=6*SS, joint="curve")
    mo = float(MOUTH[i]); jit = 0.8+0.2*math.sin(t*17)*math.sin(t*5.3+1)
    hgt = 4+40*mo*jit; wd = 24+14*mo; my = 862
    d.ellipse(s(565-wd, my-hgt/2, 565+wd, my+hgt/2), fill=(170, 90, 84))
    if hgt > 8:
        d.ellipse(s(565-wd+6, my-hgt/2+5, 565+wd-6, my+hgt/2-3), fill=(90, 30, 34))
        d.chord(s(565-wd+10, my-hgt/2+5, 565+wd-10, my-hgt/2+16), 180, 360, fill=(245, 242, 236))
    return img.resize((img.width//SS, img.height//SS), Image.LANCZOS)

# ---------- subtitles (same style as zikir_kartun) ----------
L = ("لَا إِلَٰهَ إِلَّا ٱللَّهُ", "Tiada Tuhan melainkan Allah")
M = ("مُحَمَّدٌ رَسُولُ ٱللَّهِ", "Nabi Muhammad pesuruh Allah")
Y = ("يَا ٱللَّهُ", "Ya Allah")
SEGS = [(0.0, 12.4, L), (12.46, 16.6, M), (16.68, 28.4, L), (28.44, 32.7, M), (32.74, 44.7, L),
        (44.76, 48.8, M), (48.88, 61.4, L), (61.46, 65.0, M), (65.04, 101.5, Y)]
FA = ImageFont.truetype(f"{S}/npm/font/package/files/amiri-quran-arabic-400-normal.woff", 84, layout_engine=ImageFont.Layout.RAQM)
FT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 34)
FH = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf", 30)
BAND = (1180, 1465)
def card(ar, tr):
    im = Image.new("RGBA", (W, BAND[1]-BAND[0]), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((W/2, 20), ar, font=FA, fill=(255, 238, 200, 255), anchor="ma", direction="rtl")
    d.text((W/2, 178), tr, font=FT, fill=(230, 230, 240, 240), anchor="ma")
    sh = im.split()[3].filter(ImageFilter.GaussianBlur(6)).point(lambda v: int(v*0.85))
    o = Image.new("RGBA", im.size, (0, 0, 0, 0)); o.putalpha(sh)
    return Image.alpha_composite(o, im)
CARDS = [card(*s_[2]) for s_ in SEGS]
HEADER = Image.new("RGBA", (W, 70), (0, 0, 0, 0))
ImageDraw.Draw(HEADER).text((W/2, 14), "Zikir Tahlil", font=FH, fill=(214, 176, 100, 235), anchor="ma")
yy = np.arange(BAND[1]-BAND[0], dtype=np.float32)
BAND_ALPHA = Image.fromarray((np.clip(np.minimum(yy, yy[::-1])/45, 0, 1)*150).astype(np.uint8)[:, None].repeat(W, 1))
BAND_IMG = Image.new("RGBA", (W, BAND[1]-BAND[0]), (6, 8, 20, 0)); BAND_IMG.putalpha(BAND_ALPHA)

YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
def radial(x, y, r): return np.exp(-(((XX-x)**2+(YY-y)**2)/(2*r*r)))
LAMP_G = [radial(x, y, 70)*k for x, y, k in LAMPS]
HALO = radial(560, 720, 330)
WARM = np.array([255, 200, 120], np.float32)
BGA = np.asarray(BG).astype(np.float32)
rng = np.random.default_rng(9); NP = 50
P0 = np.c_[rng.uniform(0, W, NP), rng.uniform(100, 1200, NP)]; PV = rng.uniform(6, 20, NP); PPH = rng.uniform(0, 6.28, NP)

def frame(i):
    t = i/FPS; e = float(ENV[i])
    img = BGA + (HALO*(0.10+0.22*e))[..., None]*WARM
    for k, g in enumerate(LAMP_G): img += (g*(0.55+0.15*math.sin(t*2.1+k)))[..., None]*WARM
    base = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert("RGBA")
    d = ImageDraw.Draw(base)
    for x, y, k in LAMPS:
        d.line([(x, 0), (x, y-30)], fill=(90, 70, 50), width=3); d.ellipse([x-24, y-28, x+24, y+20], fill=(255, 214, 140))
    for q in range(NP):
        y = (P0[q, 1]-PV[q]*t) % 1100 + 100; x = P0[q, 0]+15*math.sin(t*0.6+PPH[q])
        d.ellipse([x-2, y-2, x+2, y+2], fill=(255, 230, 170, int(120+100*e)))
    # friends seated behind, swaying gently, slightly blurred/darker
    back = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for k, ((bx, by, s_, fd), sp) in enumerate(zip(BACK_BOYS, SBOYS)):
        back.alpha_composite(sp, (int(bx+6*math.sin(t*1.1+k*1.7)), int(by)))
    back = back.filter(ImageFilter.GaussianBlur(3))
    dark = Image.new("RGBA", (W, H), (10, 14, 34, 0)); dark.putalpha(back.split()[3].point(lambda v: int(v*0.35)))
    base = Image.alpha_composite(Image.alpha_composite(base, back), dark)
    # main boy: gentle zikir sway
    fg = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fg.alpha_composite(BODY)
    hd = draw_head(t, i); hd = hd.resize((int(hd.width*1.25), int(hd.height*1.25)), Image.BICUBIC)
    head = hd.rotate(2.0*math.sin(t*2*math.pi/4.1), resample=Image.BICUBIC, center=(262, 700))
    fg.alpha_composite(head, (298, 300+int(3*e)))
    fg.alpha_composite(ARM)
    fg = fg.rotate(1.2*math.sin(t*2*math.pi/4.1+0.6), resample=Image.BICUBIC, center=(W/2, H))
    base = Image.alpha_composite(base, fg)
    # subtitles
    base.alpha_composite(BAND_IMG, (0, BAND[0]))
    base.alpha_composite(HEADER, (0, 40))
    for k, (a0, a1, _) in enumerate(SEGS):
        f = min((t-a0)/0.35 if k else 1, (a1-t)/0.35, 1)
        if f > 0:
            cd = CARDS[k].copy(); cd.putalpha(cd.split()[3].point(lambda v, f=f: int(v*f)))
            base.alpha_composite(cd, (0, BAND[0]))
    out = np.asarray(base.convert("RGB")).astype(np.float32)*min(1, t/0.8, (DUR-t)/1.5)
    return np.clip(out, 0, 255).astype(np.uint8).tobytes()

if __name__ == "__main__":
    if len(sys.argv) > 2:
        n = int(float(sys.argv[2].lstrip("-"))*FPS)
        Image.frombytes("RGB", (W, H), frame(n)).save(f"{S}/v4/preview.png"); sys.exit()
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                           "-i", "-", "-i", f"{S}/v4/mix.wav", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", f"{S}/v4/anim_duet.mp4"], stdin=subprocess.PIPE)
    with Pool(4) as p:
        for b in p.imap(frame, range(NF), chunksize=4): ff.stdin.write(b)
    ff.stdin.close(); ff.wait()
