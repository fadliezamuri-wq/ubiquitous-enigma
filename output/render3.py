"""Cartoonize a video frame-by-frame, keep its audio, and add zikir subtitles
in the earlier style. usage: python3 render3.py <scratch_dir> <video> [-preview_sec]"""
import sys, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from multiprocessing import Pool

S, V = sys.argv[1], sys.argv[2]; A = f"{S}/v3"
SW, SH, FPS = 576, 1024, 24
W, H = 1080, 1920

def cartoon(bgr):
    big = cv2.resize(bgr, (SW*2, SH*2), interpolation=cv2.INTER_CUBIC)
    sm = big
    for _ in range(4): sm = cv2.bilateralFilter(sm, 9, 35, 9)
    lab = cv2.cvtColor(sm, cv2.COLOR_BGR2LAB).astype(np.float32)
    lab[..., 0] = np.round(lab[..., 0]/16)*16
    lab[..., 1:] = np.round((lab[..., 1:]-128)/5)*5+128
    flat = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    flat = cv2.bilateralFilter(flat, 9, 40, 9)
    hsv = cv2.cvtColor(flat, cv2.COLOR_BGR2HSV).astype(np.float32); hsv[..., 1] *= 1.2
    flat = cv2.cvtColor(np.clip(hsv, 0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR)
    g = cv2.medianBlur(cv2.cvtColor(big, cv2.COLOR_BGR2GRAY), 7)
    edges = cv2.adaptiveThreshold(g, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY, 13, 6)
    edges = cv2.medianBlur(edges, 3)
    edges = cv2.GaussianBlur(edges, (3, 3), 0).astype(np.float32)/255
    out = flat.astype(np.float32)*(0.2+0.8*edges[..., None])
    return cv2.resize(np.clip(out, 0, 255).astype(np.uint8), (W, H), interpolation=cv2.INTER_AREA)

# ---------- subtitles ----------
L = ("لَا إِلَٰهَ إِلَّا ٱللَّهُ", "Tiada Tuhan melainkan Allah")
M = ("مُحَمَّدٌ رَسُولُ ٱللَّهِ", "Nabi Muhammad pesuruh Allah")
Y = ("يَا ٱللَّهُ", "Ya Allah")
SEGS = [(0.0, 12.4, L), (12.46, 16.6, M), (16.68, 28.4, L), (28.44, 32.7, M), (32.74, 44.7, L),
        (44.76, 48.8, M), (48.88, 61.4, L), (61.46, 65.0, M), (65.04, 101.5, Y)]
FA = ImageFont.truetype(f"{S}/npm/font/package/files/amiri-quran-arabic-400-normal.woff", 84, layout_engine=ImageFont.Layout.RAQM)
FT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 34)
FH = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf", 30)
BAND = (1005, 1290)   # covers the original burned-in subtitle
def card(ar, tr):
    im = Image.new("RGBA", (W, BAND[1]-BAND[0]), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((W/2, 20), ar, font=FA, fill=(255, 238, 200, 255), anchor="ma", direction="rtl")
    d.text((W/2, 178), tr, font=FT, fill=(230, 230, 240, 240), anchor="ma")
    sh = im.split()[3].filter(ImageFilter.GaussianBlur(6)).point(lambda v: int(v*0.85))
    o = Image.new("RGBA", im.size, (0, 0, 0, 0)); o.putalpha(sh)
    return Image.alpha_composite(o, im)
CARDS = [card(*s_[2]) for s_ in SEGS]
HEADER = Image.new("RGBA", (W, 70), (0, 0, 0, 0))
ImageDraw.Draw(HEADER).text((W/2, 14), "Zikir Tahlil",
                            font=FH, fill=(214, 176, 100, 235), anchor="ma")
yy = np.arange(BAND[1]-BAND[0], dtype=np.float32)
BAND_A = np.clip(np.minimum(yy, yy[::-1])/45, 0, 1)[:, None, None]   # soft top/bottom edges
TOP = np.clip(1 - np.arange(H, dtype=np.float32)/320, 0, 1)[:, None, None]

def process(args):
    i, raw = args
    t = i/FPS
    bgr = np.frombuffer(raw, np.uint8).reshape(SH, SW, 3)
    c = cartoon(bgr).astype(np.float32)
    # frosted dark band over the old subtitle
    b0, b1 = BAND
    reg = c[b0:b1]; blur = cv2.GaussianBlur(reg, (0, 0), 18)*0.42
    c[b0:b1] = reg*(1-BAND_A) + blur*BAND_A
    c = c*(1-0.45*TOP)
    img = Image.fromarray(cv2.cvtColor(np.clip(c, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)).convert("RGBA")
    img.alpha_composite(HEADER, (0, 40))
    for k, (a0, a1, _) in enumerate(SEGS):
        f = min((t-a0)/0.35, (a1-t)/0.35, 1)
        if k == 0: f = min((a1-t)/0.35, 1)
        if f > 0:
            cd = CARDS[k].copy(); cd.putalpha(cd.split()[3].point(lambda v, f=f: int(v*f)))
            img.alpha_composite(cd, (0, b0))
    return img.convert("RGB").tobytes()

def frames():
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", V, "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
    i = 0
    while True:
        b = p.stdout.read(SW*SH*3)
        if len(b) < SW*SH*3: break
        yield i, b; i += 1

if __name__ == "__main__":
    if len(sys.argv) > 3:
        sec = float(sys.argv[3].lstrip("-")); n = int(sec*FPS)
        for i, b in frames():
            if i == n: Image.frombytes("RGB", (W, H), process((i, b))).save(f"{A}/preview.png"); break
        sys.exit()
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                            "-i", "-", "-i", V, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                            "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", f"{A}/out.mp4"], stdin=subprocess.PIPE)
    with Pool(4) as p:
        for b in p.imap(process, frames(), chunksize=4): enc.stdin.write(b)
    enc.stdin.close(); enc.wait()
