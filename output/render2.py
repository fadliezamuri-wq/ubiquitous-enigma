"""Mengaji animation: character facing camera reciting Ali 'Imran 3:190-194.
usage: python3 render2.py <scratch_dir> [-frame_for_preview]"""
import sys, wave, math, json, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from multiprocessing import Pool

S = sys.argv[1]; A = f"{S}/v2"
W, H, FPS = 1080, 1920, 30
exec(open(f"{S}/bg_part.py").read())  # lerp(), background()

# ---------- face parameters (tune to match the user's photo) ----------
FACE = dict(
    skin=(196, 146, 108), skin_shade=(172, 124, 90), hair=(28, 22, 20),
    beard=True, beard_col=(34, 26, 22), mustache=True,
    glasses=False, glass_col=(60, 50, 40),
    kopiah=True, kopiah_col=(246, 244, 238), robe=(236, 232, 222), robe_shade=(206, 200, 190),
    face_w=250, face_h=310, brow_th=9, lips=(150, 80, 70),
)

# ---------- audio envelope ----------
with wave.open(f"{A}/voice.wav") as w:
    sr = w.getframerate()
    a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
DUR = len(a)/sr; NF = int(DUR*FPS); hop = sr//FPS
db = 20*np.log10(np.array([np.sqrt(np.mean(a[i*hop:(i+1)*hop]**2)+1e-12) for i in range(NF)]))
lo, hi = np.percentile(db, 10), np.percentile(db, 98)
env = np.clip((db-lo)/(hi-lo), 0, 1)
ENV = np.zeros_like(env); MOUTH = np.zeros_like(env); v = m = 0
for i, e in enumerate(env):
    v += (e-v)*(0.45 if e > v else 0.08); ENV[i] = v
    m += (e-m)*(0.7 if e > m else 0.35); MOUTH[i] = m

# ---------- character ----------
SS = 2
def body_sprite():
    F = FACE; img = Image.new("RGBA", (W*SS, H*SS), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    s = lambda *p: [c*SS for c in p]
    robe, sh = F["robe"]+(255,), F["robe_shade"]+(255,)
    d.ellipse(s(150, 1660, 930, 1890), fill=sh)                       # crossed legs
    d.ellipse(s(190, 1650, 890, 1860), fill=robe)
    d.polygon(s(345, 1150, 735, 1150, 800, 1700, 280, 1700), fill=robe)  # torso
    d.ellipse(s(300, 1110, 470, 1260), fill=robe); d.ellipse(s(610, 1110, 780, 1260), fill=robe)
    d.rounded_rectangle(s(500, 1040, 580, 1160), radius=30*SS, fill=F["skin_shade"]+(255,))  # neck
    d.chord(s(470, 1110, 610, 1190), 0, 180, fill=F["skin_shade"]+(255,))
    d.arc(s(462, 1100, 618, 1200), 0, 180, fill=sh, width=6*SS)           # collar
    d.line(s(540, 1195, 540, 1400), fill=sh, width=4*SS)
    for sd in (-1, 1):                                                    # arms to the book
        d.polygon(s(540+sd*200, 1170, 540+sd*250, 1230, 540+sd*260, 1500, 540+sd*215, 1590, 540+sd*165, 1560, 540+sd*175, 1300), fill=sh)
    # rehal (wooden X stand) and closed-back view of the open mushaf
    wood, wood2 = (122, 78, 44, 255), (92, 58, 32, 255)
    d.polygon(s(380, 1860, 410, 1860, 700, 1560, 670, 1560), fill=wood2)
    d.polygon(s(670, 1860, 700, 1860, 410, 1560, 380, 1560), fill=wood)
    green, gold, page = (24, 92, 70, 255), (212, 172, 90, 255), (244, 236, 214, 255)
    d.polygon(s(540, 1470, 540, 1640, 300, 1690, 300, 1520), fill=page)   # page edges
    d.polygon(s(540, 1470, 540, 1640, 780, 1690, 780, 1520), fill=page)
    d.polygon(s(540, 1488, 540, 1652, 312, 1704, 312, 1540), fill=green)
    d.polygon(s(540, 1488, 540, 1652, 768, 1704, 768, 1540), fill=green)
    d.polygon(s(520, 1510, 520, 1630, 335, 1675, 335, 1555), outline=gold, width=4*SS)
    d.polygon(s(560, 1510, 560, 1630, 745, 1675, 745, 1555), outline=gold, width=4*SS)
    for cx_ in (428, 652):
        d.ellipse(s(cx_-26, 1566, cx_+26, 1618), outline=gold, width=4*SS)
    d.line(s(540, 1470, 540, 1652), fill=(14, 60, 46, 255), width=6*SS)
    for sd in (-1, 1):                                                    # hands holding covers
        d.ellipse(s(540+sd*232-30, 1555, 540+sd*232+30, 1635), fill=F["skin"]+(255,))
    return img.resize((W, H), Image.LANCZOS)

HB = (380, 650, 700, 1110)   # head box in frame coords
def head_base():
    F = FACE; x0, y0 = HB[0], HB[1]
    img = Image.new("RGBA", ((HB[2]-x0)*SS, (HB[3]-y0)*SS), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    s = lambda *p: [(c-(x0 if k % 2 == 0 else y0))*SS for k, c in enumerate(p)]
    cx, fw, fh = 540, F["face_w"], F["face_h"]; ft, fb = 745, 745+fh
    skin, ss = F["skin"]+(255,), F["skin_shade"]+(255,)
    d.ellipse(s(cx-fw/2-22, 865, cx-fw/2+14, 955), fill=ss); d.ellipse(s(cx+fw/2-14, 865, cx+fw/2+22, 955), fill=ss)  # ears
    d.ellipse(s(cx-fw/2, ft, cx+fw/2, fb), fill=skin)
    d.ellipse(s(cx-fw/2-4, ft+10, cx-fw/2+28, ft+150), fill=F["hair"]+(255,))  # sideburns
    d.ellipse(s(cx+fw/2-28, ft+10, cx+fw/2+4, ft+150), fill=F["hair"]+(255,))
    if F["beard"]:
        bc = F["beard_col"]+(255,)
        pts = []
        for k in range(31):
            t = math.pi*k/30
            pts.append((cx-(fw/2+2)*math.cos(t), 900+(fb-900+18)*math.sin(t)))
        inner = []
        for k in range(30, -1, -1):
            t = math.pi*k/30
            inner.append((cx-(fw/2-34)*math.cos(t), 960+(fb-960-34)*math.sin(t)*0.9))
        d.polygon(s(*[c for p in pts+inner for c in p]), fill=bc)
        d.chord(s(cx-70, 975, cx+70, fb+4), 0, 180, fill=bc)
    d.line(s(cx, 900, cx-10, 962), fill=ss, width=5*SS)                        # nose
    d.arc(s(cx-24, 945, cx+14, 975), 20, 160, fill=ss, width=5*SS)
    if F["kopiah"]:
        kc = F["kopiah_col"]+(255,)
        d.chord(s(cx-fw/2-6, ft-55, cx+fw/2+6, ft+95), 180, 360, fill=kc)
        d.rectangle(s(cx-fw/2-6, ft+19, cx+fw/2+6, ft+38), fill=kc)
        for k in range(4): d.line(s(cx-fw/2+40-k*8, ft-20+k*12, cx+fw/2-40+k*8, ft-20+k*12), fill=(222, 220, 210, 255), width=2*SS)
    else:
        d.chord(s(cx-fw/2-6, ft-30, cx+fw/2+6, ft+120), 180, 360, fill=F["hair"]+(255,))
    for sd in (-1, 1):                                                          # eyebrows
        bx = cx+sd*55
        d.line(s(bx-38*sd, 872, bx, 864, bx+34*sd, 874), fill=F["hair"]+(255,), width=F["brow_th"]*SS, joint="curve")
    return img

BODY = body_sprite(); HEAD0 = head_base()

def draw_head(t, i):
    F = FACE; img = HEAD0.copy(); d = ImageDraw.Draw(img)
    x0, y0 = HB[0], HB[1]
    s = lambda *p: [(c-(x0 if k % 2 == 0 else y0))*SS for k, c in enumerate(p)]
    cx = 540
    blink = (t % 4.3) < 0.13
    for sd in (-1, 1):                                                          # eyes looking down at the mushaf
        ex, ey = cx+sd*55, 905
        if blink:
            d.arc(s(ex-26, ey-12, ex+26, ey+12), 10, 170, fill=(40, 28, 24, 255), width=5*SS)
        else:
            d.chord(s(ex-26, ey-10, ex+26, ey+16), 0, 180, fill=(250, 246, 240, 255))
            d.ellipse(s(ex-12, ey-2, ex+12, ey+18), fill=(46, 30, 22, 255))
            d.rectangle(s(ex-28, ey-14, ex+28, ey+3), fill=F["skin"]+(255,))       # lowered lid
            d.line(s(ex-27, ey+3, ex+27, ey+3), fill=(40, 28, 24, 255), width=5*SS)
    if F["glasses"]:
        for sd in (-1, 1):
            d.rounded_rectangle(s(cx+sd*55-44, 878, cx+sd*55+44, 940), radius=14*SS, outline=F["glass_col"]+(255,), width=5*SS)
        d.line(s(cx-11, 900, cx+11, 900), fill=F["glass_col"]+(255,), width=5*SS)
    # mouth (lip-sync to recitation loudness)
    mo = float(MOUTH[i]); jit = 0.75+0.25*math.sin(t*23.0)*math.sin(t*7.3+1)
    hgt = 3+24*mo*jit; wd = 30+12*mo
    my = 1000
    d.ellipse(s(cx-wd, my-hgt/2, cx+wd, my+hgt/2+4), fill=F["lips"]+(255,))
    if hgt > 6:
        d.ellipse(s(cx-wd+7, my-hgt/2+4, cx+wd-7, my+hgt/2), fill=(60, 18, 22, 255))
        d.rectangle(s(cx-wd+12, my-hgt/2+4, cx+wd-12, my-hgt/2+9), fill=(240, 236, 228, 255))
    if F["mustache"]:
        d.polygon(s(cx-44, my-8-hgt/2, cx-30, my-22-hgt/2, cx, my-26-hgt/2, cx+30, my-22-hgt/2, cx+44, my-8-hgt/2, cx, my-14-hgt/2), fill=F["beard_col"]+(255,))
    return img.resize((img.width//SS, img.height//SS), Image.LANCZOS)

# ---------- Quran text (Ali 'Imran 3:190-194 from quran-json) ----------
OPEN = str.maketrans({"ٗ": "ࣰ", "ٞ": "ࣱ", "ٖ": "ࣲ"})
_q = json.load(open(f"{S}/npm/qj/package/dist/quran.json"))[2]["verses"]
V = {n: _q[n-1]["text"].translate(OPEN).split() for n in range(190, 195)}
def j(ws): return " ".join(ws)
def num(n): return " ۝" + "".join(chr(0x660+int(c)) for c in str(n))
SEGS = [
 (0.0, 5.9, "أَعُوذُ بِٱللَّهِ مِنَ ٱلشَّيۡطَٰنِ ٱلرَّجِيمِ", "Aku berlindung dengan Allah daripada syaitan yang direjam."),
 (6.2, 19.6, j(V[190]) + num(190), "Sesungguhnya pada kejadian langit dan bumi, dan pada pertukaran malam dan siang, terdapat tanda-tanda (kekuasaan Allah) bagi orang-orang yang berakal;"),
 (19.6, 28.6, j(V[191][:7]), "(iaitu) orang-orang yang mengingati Allah semasa berdiri, duduk dan berbaring,"),
 (28.6, 45.4, j(V[191][7:]) + num(191), "serta memikirkan tentang kejadian langit dan bumi (sambil berkata): \"Wahai Tuhan kami, tidaklah Engkau menciptakan semua ini dengan sia-sia. Maha Suci Engkau, maka peliharalah kami daripada azab neraka."),
 (45.4, 62.3, j(V[192]) + num(192), "Wahai Tuhan kami, sesungguhnya sesiapa yang Engkau masukkan ke dalam neraka, maka sungguh Engkau telah menghinakannya, dan tiada bagi orang-orang yang zalim seorang penolong pun."),
 (62.3, 77.6, j(V[193][:10]), "Wahai Tuhan kami, sesungguhnya kami telah mendengar seorang penyeru yang menyeru kepada iman: \"Berimanlah kamu kepada Tuhan kamu\", maka kami pun beriman."),
 (77.6, 90.6, j(V[193][10:]) + num(193), "Wahai Tuhan kami, ampunkanlah dosa-dosa kami, hapuskanlah kesalahan-kesalahan kami, dan wafatkanlah kami bersama orang-orang yang berbakti."),
 (90.6, 999, j(V[194]) + num(194), "Wahai Tuhan kami, kurniakanlah kepada kami apa yang telah Engkau janjikan kepada kami melalui rasul-rasul-Mu, dan janganlah Engkau hinakan kami pada hari kiamat. Sesungguhnya Engkau tidak memungkiri janji."),
]
FA = ImageFont.truetype(f"{S}/npm/font/package/files/amiri-quran-arabic-400-normal.woff", 56, layout_engine=ImageFont.Layout.RAQM)
FT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 27)
FH = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf", 28)
def wrap(words, font, maxw, rtl=False):
    lines, cur = [], []
    for w_ in words:
        t_ = " ".join(cur+[w_])
        if cur and font.getlength(t_, **({"direction": "rtl"} if rtl else {})) > maxw: lines.append(" ".join(cur)); cur = [w_]
        else: cur.append(w_)
    return lines + [" ".join(cur)]
def text_card(ar, tr):
    im = Image.new("RGBA", (W, 620), (0, 0, 0, 0)); d = ImageDraw.Draw(im); y = 0
    for ln in wrap(ar.split(), FA, 980, True):
        d.text((W/2, y), ln, font=FA, fill=(255, 238, 200, 255), anchor="ma", direction="rtl"); y += 100
    y += 34
    for ln in wrap(tr.split(), FT, 940):
        d.text((W/2, y), ln, font=FT, fill=(225, 225, 235, 235), anchor="ma"); y += 37
    sh = im.split()[3].filter(ImageFilter.GaussianBlur(6)).point(lambda v: int(v*0.85))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0)); out.putalpha(sh)
    return Image.alpha_composite(out, im), y
CARDS = [text_card(a_, t_) for _, _, a_, t_ in SEGS]
HEADER = Image.new("RGBA", (W, 60), (0, 0, 0, 0))
ImageDraw.Draw(HEADER).text((W/2, 10), "Surah Ali 'Imran  •  3 : 190–194", font=FH, fill=(214, 176, 100, 230), anchor="ma")

# ---------- lighting ----------
BG = np.asarray(background()).astype(np.float32)
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32); CX = W/2
def radial(x, y, r): return np.exp(-(((XX-x)**2+(YY-y)**2)/(2*r*r)))
HALO = radial(CX, 900, 300)
TOPSHADE = np.clip(1.3 - YY/700, 0, 1)**1.1
VIG = 1 - 0.55*np.clip(((XX-CX)/W*1.3)**2 + ((YY-H*0.5)/H*1.1)**2, 0, 1)
WARM = np.array([255, 196, 110], np.float32)
LANTERNS = [(CX-390, 640), (CX+390, 640)]
rng = np.random.default_rng(7); NP = 60
P0 = np.c_[rng.uniform(100, 980, NP), rng.uniform(600, 1800, NP)]
PV = rng.uniform(8, 30, NP); PPH = rng.uniform(0, 6.28, NP); PR = rng.uniform(1.5, 3.5, NP)

def frame(i):
    t = i/FPS; e = float(ENV[i])
    img = BG + (HALO*(0.12+0.30*e))[..., None]*WARM
    for k, (lx, ly) in enumerate(LANTERNS):
        img += (radial(lx, ly, 80)*(0.35+0.3*e))[..., None]*WARM*0.8
    img = img*VIG[..., None]*(1-0.8*TOPSHADE[..., None])
    base = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert("RGBA")
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    for k, (lx, ly) in enumerate(LANTERNS):
        sw = math.sin(t*0.9+k)*5
        d.line([(lx, 0), (lx+sw, ly-40)], fill=(120, 100, 70, 200), width=3)
        d.polygon([(lx+sw-20, ly-40), (lx+sw+20, ly-40), (lx+sw+27, ly+8), (lx+sw, ly+45), (lx+sw-27, ly+8)], fill=(240, 180, 80, 230))
    for q in range(NP):
        y = (P0[q, 1]-PV[q]*t*(1+e)) % 1200 + 600; x = P0[q, 0]+20*math.sin(t*0.5+PPH[q])
        al = int(200*min(1, 0.25+0.7*e)*(0.5+0.5*math.sin(t*1.5+PPH[q])))
        d.ellipse([x-PR[q], y-PR[q], x+PR[q], y+PR[q]], fill=(255, 230, 170, al))
    base = Image.alpha_composite(base, ov)
    # character: gentle forward-back rocking while reciting
    bob = 4*math.sin(t*2*math.pi/3.2) + 3*e
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([170, 1800, 910, 1905], fill=(0, 0, 0, 130))
    base = Image.alpha_composite(base, sh.filter(ImageFilter.GaussianBlur(14)))
    base.alpha_composite(BODY)
    head = draw_head(t, i).rotate(1.6*math.sin(t*2*math.pi/6.5), resample=Image.BICUBIC, center=(160, 440))
    base.alpha_composite(head, (HB[0], int(HB[1]+55+bob)))
    # text
    fade = max(0, min(1, t/1.2, (DUR-t)/2.0))
    tl = Image.new("RGBA", (W, H), (0, 0, 0, 0)); tl.alpha_composite(HEADER, (0, 52))
    for k_, (a0, a1, _, _) in enumerate(SEGS):
        f_ = min((t-a0)/0.5, (min(a1, DUR-0.3)-t)/0.5, 1)
        if f_ > 0:
            c, _h = CARDS[k_]; c = c.copy(); c.putalpha(c.split()[3].point(lambda v, f_=f_: int(v*f_)))
            tl.alpha_composite(c, (0, 125))
    base = Image.alpha_composite(base, tl)
    out = np.asarray(base.convert("RGB")).astype(np.float32)*min(1, t/1.0, (DUR-t)/2.0)
    return np.clip(out, 0, 255).astype(np.uint8).tobytes()

if __name__ == "__main__":
    print("card heights:", [h for _, h in CARDS], file=sys.stderr)
    lim = int(sys.argv[2]) if len(sys.argv) > 2 else NF
    if lim < 0:
        Image.frombytes("RGB", (W, H), frame(-lim)).save(f"{A}/preview.png"); sys.exit()
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                           "-i", "-", "-i", f"{A}/voice.wav", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", f"{A}/out.mp4"], stdin=subprocess.PIPE)
    with Pool(4) as p:
        for b in p.imap(frame, range(lim), chunksize=4): ff.stdin.write(b)
    ff.stdin.close(); ff.wait()
