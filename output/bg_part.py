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

