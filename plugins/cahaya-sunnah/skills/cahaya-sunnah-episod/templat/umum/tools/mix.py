"""Mix for EP001: voices placed from timeline.js, procedural foley and room beds from events.json.
No music. Usage: python tools/mix.py <project> <lib>   → <project>/out/mix.wav
"""
import sys, json, re, wave
import numpy as np

proj, lib = sys.argv[1], sys.argv[2]
sys.path.insert(0, lib + '/core/audio')
from sfx import SR, noise, bp, lp, hp, norm, t_, env_exp, brown, whoosh, ding, compress, limit, add  # noqa: E402

rng = np.random.default_rng(11)
TL = json.loads(re.search(r'window\.TL\s*=\s*(\{.*\});', open(proj + '/timeline.js').read(), re.S).group(1))
EVJ = json.load(open(proj + '/events.json'))
DUR = EVJ['dur']; EV = EVJ['ev']
buf = np.zeros((int((DUR + .5) * SR), 2))


def readwav(p):
    with wave.open(p) as w:
        assert w.getframerate() == SR and w.getsampwidth() == 2, p
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
        return x.reshape(-1, w.getnchannels()).mean(1)


def fade(x, a=.02, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    x[:na] *= np.linspace(0, 1, na); x[-nb:] *= np.linspace(1, 0, nb); return x


# ---------- foley ----------
def brush(v=1.0):
    d = .38 + rng.random() * .15; tt = t_(d)
    x = bp(noise(d), 1800, 6000) * np.sin(np.pi * tt / d) ** 1.5
    return norm(x) * v


def pencil(d=.6, v=1.0):
    tt = t_(d); grit = (rng.random(len(tt)) > .97).astype(float)
    x = hp(noise(d), 3000) * .35 + bp(grit, 2500, 7000) * 1.5
    am = .6 + .4 * np.abs(np.sin(2 * np.pi * 5.5 * tt + rng.random() * 3))
    return norm(x * am * np.minimum(1, tt / .05) * np.minimum(1, (d - tt) / .08)) * v


def mist(v=1.0):
    return norm(lp(whoosh(1.1), 2500)) * v


def drop(v=1.0):
    d = .35; tt = t_(d); f = 1500 * np.exp(-tt * 9) + 600
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .05)
    return norm(x + hp(noise(d), 4000) * env_exp(d, .004) * .3) * v


def page(v=1.0):
    d = .5; tt = t_(d)
    x = bp(noise(d), 900, 5000) * (np.abs(np.sin(2 * np.pi * 7 * tt)) ** 2 * .6 + .4) * np.sin(np.pi * tt / d)
    return norm(x) * v


def lamp(v=1.0):
    d = .9; tt = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * tt) * env_exp(d, tau) for f, a, tau in [(880, 1, .3), (1320, .4, .2), (1760, .2, .12)])
    return norm(x * np.minimum(1, tt / .01)) * v


def phone_ping(v=1.0):   # small, soft "like" notification, higher and shorter than a bell
    d = .35; tt = t_(d)
    x = np.sin(2 * np.pi * 1760 * tt) * env_exp(d, .07) + np.sin(2 * np.pi * 2640 * tt) * env_exp(d, .04) * .5
    return norm(x) * v


# ---------- beds and activities ----------
def env_lin(n, a, b):
    e = np.ones(n); na, nb = min(n, int(a * SR)), min(n, int(b * SR))
    e[:na] = np.linspace(0, 1, na); e[n - nb:] *= np.linspace(1, 0, nb); return e


def bed(name, d):
    n = int(d * SR); tt = t_(d)[:n]
    air = lp(brown(d), 500)[:n] * .5
    if name == 'room':
        return air * .55
    if name == 'hush':
        return air * .3
    out = air.copy()
    if name == 'morning':    # birds: short chirp sweeps, sparse
        t = .3
        while t < d - .4:
            cd = .06 + rng.random() * .08; ct = t_(cd); f0 = 2800 + rng.random() * 1800
            ch = np.sin(2 * np.pi * np.cumsum(f0 + 900 * np.sin(np.pi * ct / cd)) / SR) * np.sin(np.pi * ct / cd)
            for k in range(1 + int(rng.random() * 3)):
                s = int((t + k * (cd + .05)) * SR)
                if s + len(ch) < n: out[s:s + len(ch)] += ch * .09
            t += .6 + rng.random() * 1.8
        return out
    if name == 'dusk':       # crickets: pulsed narrow band around 4.5 kHz
        cr = bp(noise(d), 4300, 4700)[:n] * (np.sin(2 * np.pi * 28 * tt) > .2) * (np.sin(2 * np.pi * .7 * tt) > -.3)
        return out * .8 + norm(cr) * .05
    return air


def activity(kind, d):
    n = int(d * SR); tt = t_(d)[:n]
    if kind == 'scrub':      # bristles on tile, ~2.6 strokes a second
        x = bp(noise(d), 1500, 7000)[:n] * np.abs(np.sin(2 * np.pi * 1.3 * tt)) ** 1.5
        return norm(x)
    if kind == 'sweep':      # broom on a wooden floor, slower and duller
        x = bp(noise(d), 600, 4000)[:n] * np.clip(np.sin(2 * np.pi * .7 * tt), 0, 1) ** 2
        return norm(x)
    if kind == 'drip':
        out = np.zeros(n); t = .2
        while t < d - .4:
            dr = drop(.4 + rng.random() * .3); s = int(t * SR); out[s:s + len(dr)] += dr[:n - s]; t += .9 + rng.random() * 1.6
        return out
    return np.zeros(n)


BED_G = {'room': .06, 'morning': .10, 'hush': .05, 'dusk': .09}
ACT_G = {'scrub': .05, 'sweep': .05, 'drip': .05}
amb = np.zeros_like(buf)
for e in EV:
    t, ty, g = e['t'], e['type'], e.get('g', 1.0)
    if ty == 'bed':
        d = e['t1'] - t + 1.2; x = bed(e['name'], d) * env_lin(int(d * SR), 1.2, 1.2) * BED_G[e['name']]
        add(amb, x, t - .6, 1.0, 0)
    elif ty in ACT_G:
        d = e['t1'] - t; x = activity(ty, d) * env_lin(int(d * SR), .4, .6) * ACT_G[ty] * g
        add(amb, x, t, 1.0, .25 if ty == 'scrub' else -.2)
    elif ty == 'brush': add(amb, brush(), t, .05 * g, rng.uniform(-.4, .4))
    elif ty == 'pencil': add(amb, pencil(e.get('dur', .6)), t, .035 * g, rng.uniform(-.2, .2))
    elif ty == 'mist': add(amb, mist(), t, .06 * g, 0)
    elif ty == 'wipe': add(amb, mist(), t, .07 * g, -.3)
    elif ty == 'page': add(amb, page(), t, .07 * g, .2)
    elif ty == 'drop': add(amb, drop(), t, .12 * g, 0)
    elif ty == 'ding': add(amb, phone_ping(), t, .10 * g, .3)
    elif ty == 'lamp': add(amb, lamp(), t, .025 * g, rng.uniform(-.5, .5))
buf += amb

# ---------- voices ----------
voice = np.zeros(len(buf))
for p in TL['PLACE']:
    x = fade(readwav(f"{proj}/audio/lines/{p['id']}.wav"))
    s = int(p['t'] * SR); e = min(len(voice), s + len(x)); voice[s:e] += x[:e - s]
voice = hp(voice, 70)
voice = compress(norm(voice, .9), thr=.3, ratio=3.0) * 1.0
buf[:, 0] += voice * .8; buf[:, 1] += voice * .8


for ch in (0, 1):
    buf[:, ch] = limit(buf[:, ch], .9)
n = int(DUR * SR); buf = buf[:n]
fo = int(1.5 * SR); buf[-fo:] *= np.linspace(1, 0, fo)[:, None]
pcm = (np.clip(buf, -1, 1) * 32767).astype(np.int16)
import os  # noqa: E402
os.makedirs(proj + '/out', exist_ok=True)
with wave.open(proj + '/out/mix.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('mix', proj + '/out/mix.wav', round(n / SR, 2), 's')
