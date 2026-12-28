import numpy as np, cv2
MX, MY, MW = 626, 331, 30          # mouth centre & half-width in the portrait (px)
def smooth(a, b, x):
    t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def open_mouth(rgba, d):
    """jaw-drop warp: lower lip & chin move down by d px, upper lip lifts a little, dark gap between."""
    if d < 0.3: return rgba
    h, w = rgba.shape[:2]
    y0, y1, x0, x1 = MY-60, MY+140, MX-130, MX+130
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    wx = np.exp(-((xx-MX)/(MW*1.7))**2)
    down = d*wx*(1-smooth(MY+55, MY+125, yy))*smooth(MY-2, MY+2, yy)     # jaw region below lip line
    up = 0.3*d*wx*smooth(MY-25, MY-2, yy)*(1-smooth(MY-2, MY+2, yy))      # upper lip lift
    mapy = yy - down + up
    roi = cv2.remap(rgba, xx, mapy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    # mouth cavity in the opened gap
    gap = np.zeros((y1-y0, x1-x0), np.float32)
    cy = MY - y0 + d*0.35; cx = MX - x0
    cv2.ellipse(gap, (int(cx), int(cy)), (int(MW*0.8), max(1, int(d*0.5))), 0, 0, 360, 1.0, -1, cv2.LINE_AA)
    gap = cv2.GaussianBlur(gap, (0, 0), 1.6)
    cav = np.array([30, 8, 12], np.float32)[None, None]   # RGB dark red
    out = roi.astype(np.float32)
    out[..., :3] = out[..., :3]*(1-gap[..., None]) + cav*gap[..., None]
    # hint of upper teeth
    teeth = np.zeros_like(gap)
    cv2.ellipse(teeth, (int(cx), int(cy - d*0.4)), (int(MW*0.55), max(1, int(d*0.12))), 0, 0, 360, 1.0, -1, cv2.LINE_AA)
    teeth = cv2.GaussianBlur(teeth, (0, 0), 1.2)*0.0
    out[..., :3] = out[..., :3]*(1-teeth[..., None]) + np.array([230, 222, 210], np.float32)*teeth[..., None]
    res = rgba.copy(); res[y0:y1, x0:x1] = np.clip(out, 0, 255).astype(np.uint8)
    return res
