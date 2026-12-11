"""Render video promosi kabinet simpanan (1080x1920, 30fps, ~32 saat).

Guna: python3 render.py  -> keluaran promo.mp4
Alatan percuma sahaja: Python Pillow + ffmpeg.
"""
import math
import os
import subprocess
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
A = lambda n: os.path.join(HERE, "assets", n)
W, H, FPS = 1080, 1920, 30
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
CREAM = (250, 240, 224)
BROWN = (120, 72, 38)
ORANGE = (238, 77, 45)

img = {k: Image.open(A(f)).convert("RGB") for k, f in {
    "wanita": "wanita.jpg", "produk": "produk.png", "kabinet": "kabinet.png",
    "saiz": "saiz.png", "f1": "f1.png", "f2": "f2.png", "f3": "f3.png"}.items()}


def font(sz):
    return ImageFont.truetype(BOLD, sz)


def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def cover(im, w, h, zoom=1.0, fx=0.5, fy=0.5):
    """Isi kotak w×h (crop tengah), dengan zoom & titik fokus."""
    s = max(w / im.width, h / im.height) * zoom
    nw, nh = int(im.width * s + 0.5), int(im.height * s + 0.5)
    r = im.resize((nw, nh), Image.LANCZOS)
    x = int((nw - w) * fx)
    y = int((nh - h) * fy)
    return r.crop((x, y, x + w, y + h))


def blur_bg(im):
    return cover(im, W, H).filter(ImageFilter.GaussianBlur(40)).point(lambda v: int(v * 0.55))


def text_box(frame, txt, y, size=78, fg=(255, 255, 255), bg=(0, 0, 0, 170), alpha=1.0, pad=28, maxw=960):
    if alpha <= 0:
        return
    f = font(size)
    d = ImageDraw.Draw(frame)
    # balut baris
    lines, cur = [], ""
    for w in txt.split(" "):
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) > maxw and cur:
            lines.append(cur)
            cur = w
        else:
            cur = t
    lines.append(cur)
    lh = int(size * 1.22)
    bw = int(max(d.textlength(l, font=f) for l in lines)) + pad * 2
    bh = lh * len(lines) + pad * 2
    layer = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    if bg:
        ld.rounded_rectangle((0, 0, bw, bh), radius=32, fill=bg)
    for i, l in enumerate(lines):
        lw = ld.textlength(l, font=f)
        ld.text(((bw - lw) / 2, pad + i * lh), l, font=f, fill=fg,
                stroke_width=0 if bg else 5, stroke_fill=(0, 0, 0))
    if alpha < 1:
        layer.putalpha(layer.getchannel("A").point(lambda v: int(v * alpha)))
    frame.paste(layer, ((W - bw) // 2, int(y)), layer)


def pop(t, start, dur=0.35):
    return ease((t - start) / dur)


def card(frame, im, cx, cy, w, scale=1.0, alpha=1.0):
    if alpha <= 0:
        return
    h = int(im.height * w / im.width)
    w2, h2 = max(1, int(w * scale)), max(1, int(h * scale))
    r = im.resize((w2, h2), Image.LANCZOS).convert("RGBA")
    m = Image.new("L", (w2, h2), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w2, h2), radius=28, fill=int(255 * alpha))
    r.putalpha(m)
    sh = Image.new("RGBA", (w2 + 60, h2 + 60), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((30, 40, w2 + 30, h2 + 40), radius=28, fill=(0, 0, 0, int(140 * alpha)))
    sh = sh.filter(ImageFilter.GaussianBlur(18))
    frame.paste(sh, (int(cx - w2 / 2 - 30), int(cy - h2 / 2 - 30)), sh)
    frame.paste(r, (int(cx - w2 / 2), int(cy - h2 / 2)), r)


BG_W = blur_bg(img["wanita"])
BG_P = blur_bg(img["produk"])

# ---- Babak (scene) ----

def s1(t, d):  # Cangkuk: wanita, zoom perlahan
    f = cover(img["wanita"], W, H, zoom=1.0 + 0.12 * t / d, fx=0.55, fy=0.35).convert("RGBA")
    text_box(f, "Rumah sempit?", 260, 96, alpha=pop(t, 0.3))
    text_box(f, "Barang bersepah merata-rata?", 420, 70, alpha=pop(t, 1.3))
    return f


def s2(t, d):
    f = cover(img["wanita"], W, H, zoom=1.18 - 0.06 * t / d, fx=0.35, fy=0.55).convert("RGBA")
    text_box(f, "Mak sibuk jaga si kecil…", 1380, 70, alpha=pop(t, 0.2))
    text_box(f, "Saya dah jumpa penyelesaiannya! ✨".replace(" ✨", ""), 1560, 70,
             bg=(238, 77, 45, 230), alpha=pop(t, 1.6))
    return f


def s3(t, d):  # Pendedahan produk
    f = BG_P.copy().convert("RGBA")
    sc = 0.85 + 0.15 * ease(t / 0.6)
    card(f, img["kabinet"], W / 2, 1010, 700, scale=sc + 0.04 * t / d)
    text_box(f, "Kabinet Simpanan Lutsinar", 120, 72, bg=(250, 240, 224, 235), fg=BROWN, alpha=pop(t, 0.3))
    text_box(f, "6 Tingkat • Boleh Lipat", 1720, 66, alpha=pop(t, 0.9))
    return f


def s4(t, d):  # Saiz
    f = BG_P.copy().convert("RGBA")
    card(f, img["saiz"], W / 2, 520, 900, scale=0.9 + 0.1 * ease(t / 0.5))
    rows = ["Lebar  80 cm", "Dalam  30 cm", "Tinggi 169 cm"]
    for i, r in enumerate(rows):
        a = pop(t, 0.6 + i * 0.45)
        text_box(f, r, 1000 + i * 170 + (1 - a) * 40, 76, bg=(250, 240, 224, 235), fg=BROWN, alpha=a)
    text_box(f, "Muat banyak, jimat ruang!", 1580, 66, bg=(238, 77, 45, 230), alpha=pop(t, 2.2))
    return f


def feat(key, title, sub):
    def s(t, d):
        f = BG_P.copy().convert("RGBA")
        a = pop(t, 0, 0.4)
        im = img[key]
        im = im.crop((0, 0, im.width, int(im.height * 0.72)))  # buang kapsyen Inggeris
        card(f, im, W / 2 + (1 - a) * 300, 780, 900, scale=1.0 + 0.04 * t / d, alpha=a)
        text_box(f, title, 1350, 72, bg=(250, 240, 224, 235), fg=BROWN, alpha=pop(t, 0.4))
        text_box(f, sub, 1560, 58, alpha=pop(t, 0.9))
        return f
    return s


def s8(t, d):  # Wanita + produk bersama
    f = Image.new("RGBA", (W, H), CREAM + (255,))
    top = cover(img["wanita"], W, 1000, zoom=1.05 + 0.05 * t / d, fx=0.5, fy=0.3)
    f.paste(top, (0, 0))
    card(f, img["kabinet"], W / 2, 1390, 330, scale=0.9 + 0.1 * ease(t / 0.5))
    text_box(f, "Rumah kemas, hati tenang", 1750, 64, bg=(0, 0, 0, 180), alpha=pop(t, 0.3))
    return f


def s9(t, d):  # Harga + CTA
    f = BG_W.copy().convert("RGBA")
    card(f, img["kabinet"], W / 2, 760, 520, scale=0.95 + 0.05 * math.sin(t * 3))
    text_box(f, "Harga hanya", 1250, 60, bg=None, alpha=pop(t, 0.2))
    p = pop(t, 0.5)
    text_box(f, "RM115.34", 1340, int(110 + 30 * (1 - p)), bg=(238, 77, 45, 240), alpha=p)
    pulse = 1 + 0.04 * math.sin(t * 6)
    text_box(f, "TEKAN BELI SEKARANG 🛒".replace(" 🛒", ""), 1580, int(70 * pulse), bg=(250, 240, 224, 245),
             fg=ORANGE, alpha=pop(t, 1.3))
    text_box(f, "Stok terhad — jangan lepaskan!", 1760, 48, bg=None, alpha=pop(t, 1.9))
    return f


SCENES = [
    (s1, 4.0), (s2, 4.0), (s3, 4.5), (s4, 4.5),
    (feat("f1", "Kapasiti Besar", "Mudah isi baju, selimut & mainan"), 3.5),
    (feat("f2", "Sisi Lebih Tebal", "Kukuh, tahan beban berat"), 3.5),
    (feat("f3", "Bahan PP Mesra Alam", "Ringan & mudah dibersihkan"), 3.5),
    (s8, 4.0), (s9, 5.0),
]
XF = 0.4  # tempoh transisi silang

total = sum(d for _, d in SCENES)
starts, acc = [], 0.0
for _, d in SCENES:
    starts.append(acc)
    acc += d


def render(time):
    i = max(k for k in range(len(SCENES)) if starts[k] <= time)
    fn, d = SCENES[i]
    lt = time - starts[i]
    fr = fn(lt, d)
    if i > 0 and lt < XF:  # silang pudar dari babak sebelum
        pfn, pd = SCENES[i - 1]
        prev = pfn(pd + lt, pd)
        fr = Image.blend(prev, fr, ease(lt / XF))
    if time > total - 0.6:  # pudar ke hitam di hujung
        fr = Image.blend(fr, Image.new("RGBA", (W, H), (0, 0, 0, 255)), ease((time - (total - 0.6)) / 0.6))
    return fr.convert("RGB")


if __name__ == "__main__":
    out = os.path.join(HERE, "promo.mp4")
    music = os.path.join(HERE, "..", "lagu", "langkah-pulang.mp3")
    n = int(total * FPS)
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
           "-r", str(FPS), "-i", "-", "-i", music, "-t", f"{total:.2f}",
           "-af", f"volume=0.6,afade=t=in:d=1,afade=t=out:st={total - 2:.2f}:d=2",
           "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for k in range(n):
        p.stdin.write(render(k / FPS).tobytes())
    p.stdin.close()
    p.wait()
    print(f"Siap: {out} ({total:.1f}s, {n} bingkai)")
