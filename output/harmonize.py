"""Align the user's zikir recording to the boy's, syllable by syllable (MFCC DTW),
re-pitch it to follow the boy's melody one octave lower (WORLD vocoder), and mix."""
import sys, numpy as np, librosa, pyworld as pw, soundfile as sf

D = sys.argv[1]
SR = 44100; FP = 5.0                      # WORLD frame period (ms)
boy, _ = librosa.load(f"{D}/../v3/voice.wav", sr=SR); me, _ = librosa.load(f"{D}/me.wav", sr=SR)
boy = boy.astype(np.float64); me = me.astype(np.float64)

def world(x):
    f0, t = pw.harvest(x, SR, f0_floor=60, f0_ceil=900, frame_period=FP)
    return f0, pw.cheaptrick(x, f0, t, SR), pw.d4c(x, f0, t, SR)
print("analysing...", flush=True)
bf0, _, _ = world(boy)
mf0, msp, map_ = world(me)

def mfcc(x, a, b):
    seg = x[int(a*SR):int(b*SR)]
    m = librosa.feature.mfcc(y=seg.astype(np.float32), sr=SR, n_mfcc=20, hop_length=int(SR*FP/1000))[1:]
    return (m - m.mean(1, keepdims=True)) / (m.std(1, keepdims=True)+1e-6)

def align(ba, bb, ua, ub):
    """frame map: for each boy WORLD frame in [ba,bb) -> user WORLD frame index"""
    B, U = mfcc(boy, ba, bb), mfcc(me, ua, ub)
    _, wp = librosa.sequence.dtw(X=U, Y=B, metric="cosine")
    wp = wp[::-1]
    nb = B.shape[1]; m = np.zeros(nb)
    for ui, bi in wp: m[bi] = ui
    m = np.maximum.accumulate(m)
    return np.round(m + ua*1000/FP).astype(int)

# pairs of (boy span, user span)
pairs = [((0.0, 32.74), (0.9, 32.1)), ((32.74, 65.0), (0.9, 32.1))]
by = [65.00, 66.64, 68.44, 70.40, 72.46, 74.42, 76.49, 78.48, 80.01, 82.02, 84.12, 86.04, 87.77, 89.39, 91.20, 93.10, 94.79, 96.76, 99.02, 101.00]
uy = [32.00, 33.53, 35.55, 37.05, 38.57, 40.85, 42.43, 44.33, 46.27, 47.60]
for k in range(len(by)-1):
    u = k % (len(uy)-1)
    pairs.append(((by[k], by[k+1]), (uy[u], uy[u+1])))

NB = len(bf0)
idx = np.full(NB, -1)
for (ba, bb), (ua, ub) in pairs:
    mp = align(ba, bb, ua, ub)
    s = int(round(ba*1000/FP)); e = min(NB, s+len(mp))
    idx[s:e] = np.clip(mp[:e-s], 0, len(mf0)-1)
print("aligned", flush=True)

valid = idx >= 0
sp = np.full((NB, msp.shape[1]), 1e-12); ap = np.ones((NB, map_.shape[1]))
sp[valid] = msp[idx[valid]]; ap[valid] = map_[idx[valid]]
uv = np.zeros(NB, bool); uv[valid] = mf0[idx[valid]] > 0          # user's own voicing
# melody: boy's pitch one octave down; fill boy-unvoiced gaps by holding last note
target = bf0/2.0
last = np.median(mf0[mf0 > 0])
for i in range(NB):
    if target[i] > 0: last = target[i]
    else: target[i] = last
f0 = np.where(uv, target, 0.0)
f0 = np.convolve(np.pad(f0, 3, mode="edge"), np.ones(7)/7, "valid")*(f0 > 0)   # smooth jitter
out = pw.synthesize(np.ascontiguousarray(f0), np.ascontiguousarray(sp), np.ascontiguousarray(ap), SR, frame_period=FP)
out = out[:len(boy)]; out = np.pad(out, (0, len(boy)-len(out)))
sf.write(f"{D}/me_aligned.wav", (out/np.abs(out).max()*0.9).astype(np.float32), SR)
print("done", flush=True)
