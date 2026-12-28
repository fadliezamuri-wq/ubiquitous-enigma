"""Premium mengaji video: 3D mosque background (three.js frames) + the user's portrait
(cut out, lip-synced, rim-lit) + 3D microphone + word-by-word Quran text.
usage: render7.py <scratch> [frame_for_preview]"""
import sys, json, math, subprocess, wave
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from multiprocessing import Pool
S = sys.argv[1]; sys.path.insert(0, S)
from mouth import open_mouth
D = f"{S}/v6"; W, H, FPS = 1080, 1920, 30

# ---------- audio ----------
with wave.open(f"{S}/v5/voice.wav") as w:
    sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
DUR = len(a)/sr; NF = int(DUR*FPS); hop = sr//FPS
db = 20*np.log10(np.array([np.sqrt(np.mean(a[i*hop:(i+1)*hop]**2)+1e-12) for i in range(NF)]))
env = np.clip((db-np.percentile(db, 10))/(np.percentile(db, 98)-np.percentile(db, 10)), 0, 1)
ENV = np.array([float(x) for x in open(f"{D}/env.txt").read().split()])
MOUTH = np.zeros(NF); m = 0
for i, e in enumerate(env):
    m += (e-m)*(0.55 if e > m else 0.3); MOUTH[i] = m

# ---------- portrait: clean cut-out (largest component only, soft edge) ----------
src = np.asarray(Image.open(f"{D}/cut.png").convert("RGBA")).copy()
al = src[..., 3]
core = cv2.erode((al > 200).astype(np.uint8), np.ones((9, 9), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(core, 8)
big = 1+np.argmax(st[1:, cv2.CC_STAT_AREA])
keep = cv2.dilate((lab == big).astype(np.uint8)*255, np.ones((15, 15), np.uint8))
keep = cv2.GaussianBlur(keep, (0, 0), 1.5).astype(np.float32)/255
src[..., 3] = (al.astype(np.float32)*keep).astype(np.uint8)
# repair: trousers came out semi-transparent; background leaked through arm gaps / car wheel
A_ = src[..., 3].astype(np.float32)
Y_, X_ = np.mgrid[0:A_.shape[0], 0:A_.shape[1]]
pants = (Y_ > 1150) & (X_ > 330) & (X_ < 900) & (A_ > 25)
A_[pants] = 255
A_[A_ < 90] = 0
v_ = src[..., :3].max(2)
rgb_ = np.ascontiguousarray(src[..., :3])
for (gx0, gx1) in ((370, 430), (810, 885)):                                   # arm/torso gaps -> fill with jacket
    box = (X_ >= gx0) & (X_ <= gx1) & (Y_ >= 750) & (Y_ <= 1000)
    hole = (box & ((v_ > 105) | (A_ < 200))).astype(np.uint8)
    rgb_ = cv2.inpaint(rgb_, hole, 9, cv2.INPAINT_TELEA)
    A_[box] = 255
src[..., :3] = rgb_
A_[(X_ < 345) & (Y_ > 1150)] = 0; A_[(X_ < 330) & (Y_ > 1090)] = 0             # car wheel
src[..., 3] = cv2.GaussianBlur(A_, (0, 0), 0.8).astype(np.uint8)
# warm the grade a touch toward the lantern light
rgb = src[..., :3].astype(np.float32)
rgb = rgb*np.array([1.03, 0.98, 0.92]) ; rgb = 255*((rgb/255)**0.95)
src[..., :3] = np.clip(rgb, 0, 255).astype(np.uint8)
PH, PW = src.shape[:2]
SC = 1.06                                         # portrait scale in frame
PX = int(W/2 - 615*SC); PY = int(H - PH*SC + 60)  # person centre x≈615 in portrait
MOUTH_F = (PX + 626*SC, PY + 331*SC)
# rim-light mask (edge band of the silhouette, stronger on top/sides)
a0 = src[..., 3].astype(np.float32)/255
edge = np.clip(a0 - cv2.erode(a0, np.ones((15, 15), np.uint8)), 0, 1)
edge = cv2.GaussianBlur(edge, (0, 0), 3)
RIM = (edge*np.linspace(1.2, 0.3, PH)[:, None]).astype(np.float32)

# ---------- microphone (3D render, transparent) ----------
mic = Image.open(f"{D}/mic/f00000.png").convert("RGBA"); mic = mic.crop(mic.getbbox())
ms = 260/mic.width; MIC = mic.resize((int(mic.width*ms), int(mic.height*ms)), Image.LANCZOS)
# head of the mic is at its upper-right; put it just below-left of the mouth
MIC_POS = (int(MOUTH_F[0] - MIC.width*0.80 - 55), int(MOUTH_F[1] + 25))

# ---------- Quran text with word timing ----------
OPEN = str.maketrans({"ٗ": "ࣰ", "ٞ": "ࣱ", "ٖ": "ࣲ"})
q = json.load(open(f"{S}/npm/qj/package/dist/quran.json"))[24]["verses"]
V = {n: q[n-1]["text"].translate(OPEN).split() for n in range(70, 74)}
def num(n): return "۝" + "".join(chr(0x660+int(c)) for c in str(n))
stt = json.load(open(f"{S}/v5/stt.json"))
SEG_WORDS = [V[70][-4:], V[71], V[72], V[73]]
NUMS = [70, 71, 72, 73]
TR = ["...dan Allah Maha Pengampun, Maha Penyayang.",
      "Dan sesiapa yang bertaubat dan beramal soleh, maka sesungguhnya dia bertaubat kepada Allah dengan sebenar-benar taubat.",
      "Dan mereka yang tidak menjadi saksi palsu, dan apabila mereka melalui perkara yang sia-sia, mereka melaluinya dengan menjaga kehormatan diri.",
      "Dan mereka yang apabila diberi peringatan dengan ayat-ayat Tuhan mereka, tidaklah mereka bersikap seperti orang yang pekak dan buta."]
SEGS = []
for k, (ws, sg) in enumerate(zip(SEG_WORDS, stt)):
    assert len(ws) == len(sg["words"])
    starts = [w_[0] for w_ in sg["words"]]
    end = stt[k+1]["start"] - 0.15 if k+1 < len(stt) else DUR - 0.2
    SEGS.append(dict(words=ws, starts=starts, t0=max(0, sg["start"]-0.25), t1=end, num=NUMS[k], tr=TR[k]))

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
    words = seg["words"] + [num(seg["num"])]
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
hd.text((W/2, 8), "سُورَةُ ٱلْفُرْقَانِ", font=FAH, fill=(240, 200, 120, 255), anchor="ma", **RTL)
hd.line([(250, 112), (430, 112)], fill=(200, 160, 90, 200), width=2); hd.line([(650, 112), (830, 112)], fill=(200, 160, 90, 200), width=2)
for cx in (540,):
    hd.regular_polygon((cx, 112, 8), 4, rotation=45, fill=(230, 190, 110, 255))
hd.text((W/2, 128), "SURAH AL-FURQAN   •   25 : 70 – 73", font=FS, fill=(220, 205, 180, 220), anchor="ma")
TOPGRAD = np.clip(1 - np.arange(H, dtype=np.float32)/820, 0, 1)**1.4
BOTGRAD = np.clip((np.arange(H, dtype=np.float32)-1500)/420, 0, 1)

def smooth01(x): x = min(1, max(0, x)); return x*x*(3-2*x)

def frame(i):
    t = i/FPS; e = float(ENV[min(i, len(ENV)-1)])
    # 3D background, upscaled with depth-of-field softness
    bg = cv2.imread(f"{D}/bg/f{i:05d}.jpg")[..., ::-1]
    bg = cv2.resize(bg, (W, H), interpolation=cv2.INTER_LANCZOS4)
    bg = cv2.GaussianBlur(bg, (0, 0), 2.2).astype(np.float32)/255
    bg = np.power(bg, 1.35)*0.92                                   # deeper, richer grade
    lum = bg.mean(2, keepdims=True)
    bg = bg + (1-lum)*np.array([0.05, -0.01, 0.10])*0.6           # violet in the shadows
    bg = bg*255
    bg *= (1-0.62*TOPGRAD)[:, None, None]
    canvas = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).convert("RGBA")
    # portrait: mouth, rim light, breathing + gentle sway
    d_open = min(8.5, 9.5*float(MOUTH[i])*(0.82+0.18*math.sin(t*19)*math.sin(t*6.1)))
    p = open_mouth(src, d_open).astype(np.float32)
    rim = RIM*(0.55+0.9*e)
    p[..., :3] = np.minimum(255, p[..., :3] + rim[..., None]*np.array([255, 185, 105])*0.85)
    pim = Image.fromarray(p.astype(np.uint8), "RGBA")
    br = 1 + 0.004*math.sin(2*math.pi*t/4.6)
    pw, ph = int(PW*SC*br), int(PH*SC*br)
    pim = pim.resize((pw, ph), Image.BICUBIC)
    ang = 0.55*math.sin(2*math.pi*t/7.3) + 0.25*math.sin(2*math.pi*t/3.1)
    pim = pim.rotate(ang, resample=Image.BICUBIC, center=(615*SC, ph), expand=False)
    # soft contact shadow / atmospheric back glow behind the person
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
    gd.ellipse([PX+120, PY+40, PX+1020, PY+900], fill=(255, 170, 80, int(40+60*e)))
    canvas = Image.alpha_composite(canvas, glow.filter(ImageFilter.GaussianBlur(90)))
    canvas.alpha_composite(pim, (PX - (pw-int(PW*SC))//2, PY - (ph-int(PH*SC)) + int(2*math.sin(2*math.pi*t/4.6))))
    canvas.alpha_composite(MIC, MIC_POS)
    # bottom vignette
    arr = np.asarray(canvas).astype(np.float32)
    arr[..., :3] *= (1-0.45*BOTGRAD)[:, None, None]
    canvas = Image.fromarray(arr.astype(np.uint8), "RGBA")
    # text
    ht = smooth01((t-0.3)/1.2)*smooth01((DUR-t)/1.5)
    if ht > 0:
        h_ = HEAD.copy(); h_.putalpha(h_.split()[3].point(lambda v: int(v*ht))); canvas.alpha_composite(h_, (0, 60))
    for seg in SEGS:
        f = smooth01((t-seg["t0"])/0.45)*smooth01((seg["t1"]-t)/0.45)
        if f <= 0: continue
        lay = Image.new("RGBA", (W, 600), (0, 0, 0, 0))
        nw = len(seg["words"])
        cur = max([k for k, s_ in enumerate(seg["starts"]) if s_ <= t + 0.05], default=-1)
        for k in range(nw + 1):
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
    out = np.asarray(canvas.convert("RGB")).astype(np.float32)*smooth01(t/0.8)*smooth01((DUR-t)/1.2)
    return np.clip(out, 0, 255).astype(np.uint8).tobytes()

if __name__ == "__main__":
    if len(sys.argv) > 2:
        Image.frombytes("RGB", (W, H), frame(int(sys.argv[2]))).save(f"{D}/preview.png"); sys.exit()
    n = min(NF, len([1 for _ in __import__("os").scandir(f"{D}/bg")]))
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                           "-i", "-", "-i", f"{S}/v5/voice.wav", "-c:v", "libx264", "-preset", "slow", "-crf", "18",
                           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", f"{D}/final.mp4"], stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for b in pool.imap(frame, range(n), chunksize=2): ff.stdin.write(b)
    ff.stdin.close(); ff.wait()
