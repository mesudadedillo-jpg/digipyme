import numpy as np, wave, sys
from scipy.signal import lfilter, butter, sosfilt

SR = 48000
rng = np.random.default_rng(1)

def env(n, a, r):  # attack/release in samples, exponential decay
    e = np.ones(n)
    a = max(1, int(a)); e[:a] = np.linspace(0, 1, a)
    e[a:] = np.exp(-np.arange(n-a) / max(1, r))
    return e

def tone(freq, dur, decay, partials=((1, 1.0),), attack=0.002):
    n = int(dur*SR); t = np.arange(n)/SR
    f = np.broadcast_to(freq, (n,)) if np.ndim(freq) else np.full(n, freq)
    ph = 2*np.pi*np.cumsum(f)/SR
    s = sum(a*np.sin(ph*m) for m, a in partials)
    return s * env(n, attack*SR, decay*SR)

def bandnoise(dur, lo, hi):
    n = int(dur*SR); x = rng.standard_normal(n)
    sos = butter(2, [lo, hi], btype="band", fs=SR, output="sos")
    return sosfilt(sos, x)

def whoosh(dur=0.45, lo=300, hi=3000, peak=0.55, gain=0.35):
    n = int(dur*SR)
    x = rng.standard_normal(n)
    # sweeping lowpass via short blocks
    out = np.zeros(n); blk = 512; zi = None
    for i in range(0, n, blk):
        p = i/n
        fc = lo + (hi-lo)*(p/peak) if p < peak else hi - (hi-lo)*(p-peak)/(1-peak)
        b, a = butter(2, max(80, min(fc, 16000)), fs=SR)
        if zi is None: zi = np.zeros(max(len(a), len(b))-1)
        out[i:i+blk], zi = lfilter(b, a, x[i:i+blk], zi=zi)
    t = np.linspace(0, 1, n)
    e = np.where(t < peak, (t/peak)**2, ((1-t)/(1-peak))**1.5)
    return out*e*gain*3

def pop(f0=900, f1=280, dur=0.09, g=0.5):
    n = int(dur*SR); f = np.geomspace(f0, f1, n)
    return tone(f, dur, dur/4, ((1, 1), (2, .15)))*g

def click(g=0.4):
    n = int(0.03*SR)
    s = bandnoise(0.03, 2000, 9000)*env(n, 5, 0.003*SR)*0.6 + tone(2400, 0.03, 0.004)*0.4
    return s*g

def tick(g=0.18):
    n = int(0.02*SR)
    return bandnoise(0.02, 3000, 10000)*env(n, 2, 0.002*SR)*g

def ding(f=1320, g=0.3, dur=1.0):
    return tone(f, dur, dur/4, ((1, 1), (2.76, .25), (5.4, .08)))*g

def chime(g=0.3):
    a = ding(988, 1, 0.6); b = ding(1319, 1, 0.8)
    out = np.zeros(int(0.95*SR)); out[:len(a)] += a; out[int(.12*SR):int(.12*SR)+len(b)] += b
    return out*g

def cash(g=0.35):
    out = np.zeros(int(1.0*SR))
    for i, f in enumerate([1568, 2093]):
        s = ding(f, 1, 0.8); o = int(i*0.09*SR); out[o:o+len(s)] += s
    sh = bandnoise(0.35, 5000, 12000)*env(int(.35*SR), 200, .08*SR)*0.4
    out[:len(sh)] += sh
    return out*g

def hit(g=0.6):
    n = int(0.6*SR); f = np.geomspace(140, 45, n)
    s = tone(f, 0.6, 0.15)
    s[:int(.01*SR)] += bandnoise(0.01, 1000, 6000)*0.5
    return np.tanh(s*1.5)*g

def sparkle(g=0.2, dur=0.8, n=9):
    out = np.zeros(int(dur*SR)+SR//2)
    for i in range(n):
        f = rng.uniform(2500, 5200); o = int(rng.uniform(0, dur)*SR)
        s = tone(f, 0.25, 0.05); out[o:o+len(s)] += s*rng.uniform(.3, 1)
    return out*g

def scribble(dur=1.2, g=0.25):
    n = int(dur*SR); x = bandnoise(dur, 1500, 5000)
    t = np.arange(n)/SR
    am = 0.5 + 0.5*np.abs(np.sin(2*np.pi*5.5*t + np.sin(2*np.pi*1.3*t)*2))
    e = np.minimum(1, t/0.05)*np.minimum(1, (dur-t)/0.1)
    return x*am*e*g

def beep(g=0.18):
    n = int(0.1*SR); t = np.arange(n)/SR
    s = np.sign(np.sin(2*np.pi*1800*t))*0.5 + np.sin(2*np.pi*1800*t)*0.5
    return s*env(n, 50, 0.05*SR)*g

def rise(dur=1.6, g=0.12):
    n = int(dur*SR); f = np.geomspace(300, 1200, n)
    s = tone(f, dur, 99, ((1, 1), (2, .3)), attack=dur*0.9)
    return s*np.minimum(1, (dur-np.arange(n)/SR)/0.1)*g

def blip(g=0.25): return pop(1400, 1800, 0.07, g)
def softpop(g=0.25): return pop(700, 380, 0.07, g)
def bonk(g=0.35): return pop(420, 160, 0.14, g)

SOUNDS = dict(whoosh=lambda: whoosh(), swoosh=lambda: whoosh(0.3, 600, 5000, 0.5, 0.25), bigwhoosh=lambda: whoosh(0.8, 200, 4000, 0.6, 0.45),
              pop=pop, softpop=softpop, click=click, tick=tick, ding=ding, chime=chime, cash=cash, hit=hit,
              sparkle=sparkle, scribble=scribble, beep=beep, rise=rise, blip=blip, bonk=bonk)

def bed(dur, g=0.12):
    # soft pad: Cmaj9 - Am9 - Fmaj9 - G6, 2.4 s each
    chords = [[261.6, 329.6, 392.0, 493.9, 587.3], [220.0, 261.6, 329.6, 392.0, 493.9],
              [174.6, 261.6, 329.6, 349.2, 440.0], [196.0, 246.9, 293.7, 329.6, 392.0]]
    n = int(dur*SR); out = np.zeros(n); seg = 2.4; t = np.arange(int(seg*SR)+SR)/SR
    i = 0; pos = 0
    while pos < n:
        ch = chords[i % 4]; L = min(len(t), n-pos)
        s = np.zeros(L)
        for f in ch:
            for det in (-0.6, 0.6):
                s += np.sin(2*np.pi*(f+det)*t[:L]) + 0.25*np.sin(2*np.pi*2*(f+det)*t[:L])
        e = np.minimum(1, t[:L]/0.6) * np.minimum(1, np.maximum(0, (seg+0.9 - t[:L])/0.9))
        out[pos:pos+L] += s*e
        pos += int(seg*SR); i += 1
    sos = butter(2, 1800, fs=SR, output="sos")
    out = sosfilt(sos, out)
    # gentle pulse: soft kick on every beat (100 bpm)
    beat = 0.6
    k = tone(np.geomspace(110, 50, int(.25*SR)), .25, .07)
    for b in np.arange(0, dur, beat):
        o = int(b*SR); L = min(len(k), n-o)
        if L > 0: out[o:o+L] += k[:L]*12
    out = out/np.max(np.abs(out))
    fade = np.minimum(1, np.arange(n)/SR/0.5) * np.minimum(1, (n-np.arange(n))/SR/1.2)
    return out*fade*g

def mix(cues, dur, out_path, with_bed=True):
    n = int(dur*SR)+SR
    buf = np.zeros(n)
    for t0, name in cues:
        s = SOUNDS[name](); o = int(t0*SR)
        if o >= n: continue
        L = min(len(s), n-o); buf[o:o+L] += s[:L]
    if with_bed: buf[:int(dur*SR)] += bed(dur)
    buf = buf[:int(dur*SR)]
    buf = np.tanh(buf*1.1)
    buf = buf/np.max(np.abs(buf))*0.89
    st = np.stack([buf, buf], 1)
    with wave.open(out_path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st*32767).astype("<i2").tobytes())
