"""Building blocks for the game's sounds. Everything is made here from sine waves and noise: no recordings, so no licences."""
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve
from numba import njit
SR = 48000
RNG = np.random.default_rng(1)
def seed(n):
    global RNG; RNG = np.random.default_rng(n)
def rnd(a=0., b=1., n=None): return RNG.uniform(a, b, n)
def N(d): return int(round(d * SR))
def T(d): return np.arange(N(d)) / SR
def db(x): return 10 ** (x / 20)
def pad(x, n): return x[:n] if len(x) >= n else np.concatenate([x, np.zeros(n - len(x))])
def mix(d, *parts):
    """parts: (sound, start, gain)"""
    out = np.zeros(N(d))
    for x, at, g in parts:
        i = N(at); m = min(len(x), len(out) - i)
        if m > 0: out[i:i + m] += x[:m] * g
    return out
def add(out, x, at, g=1.):
    i = int(at * SR); m = min(len(x), len(out) - i)
    if m > 0 and i >= 0: out[i:i + m] += x[:m] * g
def addwrap(out, x, at, g=1.):
    """add into a loop: whatever runs over the end carries on at the start"""
    i = int(at * SR) % len(out); idx = (i + np.arange(len(x))) % len(out); np.add.at(out, idx, x * g)
# ---- filters
def _sos(kind, f, o): return butter(o, np.clip(np.array(f) / (SR / 2), 1e-4, .999), kind, output='sos')
def lp(x, f, o=2): return sosfilt(_sos('lowpass', f, o), x)
def hp(x, f, o=2): return sosfilt(_sos('highpass', f, o), x)
def bp(x, a, b, o=2): return sosfilt(_sos('bandpass', [a, b], o), x)
@njit(cache=True)
def _svf(x, f, q, mode, sr):
    a = b = 0.; y = np.zeros_like(x)
    for i in range(len(x)):
        g = np.tan(np.pi * min(f[i], sr * .45) / sr); k = 1 / q; h = 1 / (1 + g * (g + k)); v3 = x[i] - b; v1 = h * a + g * h * v3; v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b
        y[i] = v2 if mode == 0 else (v1 * k if mode == 1 else x[i] - k * v1 - v2)
    return y
def curve(d, *pts, exp=True):
    """a line through (time, value) points, straight in pitch when exp"""
    t = T(d); a = np.array(pts, float); return np.exp(np.interp(t, a[:, 0], np.log(np.maximum(a[:, 1], 1e-6)))) if exp else np.interp(t, a[:, 0], a[:, 1])
def sweep(x, f, q=1., mode='bp'):
    f = np.broadcast_to(np.asarray(f, float), x.shape).copy() if np.ndim(f) == 0 else f[:len(x)]; return _svf(x.astype(float), f.astype(float), float(q), {'lp': 0, 'bp': 1, 'hp': 2}[mode], SR)
# ---- noise
def white(d): return RNG.standard_normal(N(d)) * .3
def coloured(d, slope):
    n = N(d); X = np.fft.rfft(RNG.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); f[0] = f[1]; X *= (f / 1000) ** (slope / 6.02) * (f > 18); x = np.fft.irfft(X, n); return x / x.std() * .25
def pink(d): return coloured(d, -3)
def brown(d): return coloured(d, -6)
# ---- shapes in time
def dec(d, tau, a=.002):
    t = T(d); return np.minimum(1, t / max(a, 1e-5)) * np.exp(-np.maximum(0, t - a) / tau)
def bell_env(d, a, r):
    t = T(d); return np.clip(t / a, 0, 1) ** 1.3 * np.clip((d - t) / r, 0, 1) ** 1.6
def fades(x, a=.002, b=.01):
    x = x.copy(); n = min(N(a), len(x)); m = min(N(b), len(x)); x[:n] *= np.linspace(0, 1, n); x[len(x) - m:] *= np.linspace(1, 0, m) ** 1.5; return x
def wob(d, hz, depth, seed_phase=None): return 1 + depth * np.sin(2 * np.pi * (hz * T(d) + (rnd() if seed_phase is None else seed_phase)))
def drift(d, hz, depth):
    """slow random wander around 1"""
    k = max(4, int(d * hz) + 3); p = RNG.standard_normal(k); return 1 + depth * np.interp(np.linspace(0, k - 1, N(d)), np.arange(k), p)
def smooth(x, hz): return sosfiltfilt(_sos('lowpass', hz, 1), x)
# ---- tones
def tone(f, d=None, ph=0.):
    if d is not None: f = np.full(N(d), float(f)) if np.ndim(f) == 0 else f
    return np.sin(2 * np.pi * (np.cumsum(f) / SR + ph))
def saw(f, d=None, top=7000):
    """a buzzy tone with no harsh aliasing: built one harmonic at a time"""
    if d is not None and np.ndim(f) == 0: f = np.full(N(d), float(f))
    p = 2 * np.pi * (np.cumsum(f) / SR + rnd()); out = np.zeros(len(f)); m = f.max()
    for k in range(1, max(2, min(60, int(top / f.min()) + 1))):
        out += np.sin(k * p) / k * (np.clip((top * 1.15 - k * f) / (top * .3), 0, 1))
    return out * .55
def square(f, d=None, top=6000):
    if d is not None and np.ndim(f) == 0: f = np.full(N(d), float(f))
    p = 2 * np.pi * np.cumsum(f) / SR; out = np.zeros(len(f))
    for k in range(1, max(2, min(40, int(top / f.min()) + 1)), 2): out += np.sin(k * p) / k * (k * f < top)
    return out * .7
def modal(f, d, modes, a=.001):
    """something struck: modes = (ratio, seconds to fade, level)"""
    t = T(d); out = np.zeros(N(d))
    for r, tau, g in modes:
        if f * r < SR * .45: out += g * np.sin(2 * np.pi * (f * r * t + rnd(0, .1))) * np.exp(-t / tau)
    return out * np.minimum(1, t / a)
def drive(x, k): return np.tanh(x * k) / np.tanh(k)
# ---- space
def room(x, secs=.6, wet=.2, tone_hz=5000, pre=.008, tail=True):
    n = N(secs); t = np.arange(n) / SR; ir = np.random.default_rng(7).standard_normal(n) * np.exp(-t / (secs / 5)); ir = lp(ir, tone_hz, 1); ir = hp(ir, 180, 1); ir /= np.sqrt((ir ** 2).sum()); y = fftconvolve(x, ir)[:len(x) + (n if tail else 0)]
    out = np.zeros(max(len(y) + N(pre), len(x))); out[:len(x)] += x; out[N(pre):N(pre) + len(y)] += y * wet; return out
# ---- voices
VOW = {'a': (800, 1200, 2800), 'e': (480, 1900, 2600), 'i': (300, 2300, 3100), 'o': (460, 850, 2700), 'u': (320, 780, 2500), 'ae': (680, 1700, 2600)}
def voice(f0, d, v1='a', v2=None, shift=1., breath=.12, rough=0., vib=(5.5, .012)):
    n = N(d); f0 = np.full(n, float(f0)) if np.ndim(f0) == 0 else pad(f0, n); f0 = f0 * (1 + vib[1] * np.sin(2 * np.pi * vib[0] * T(d) + rnd(0, 6))) * drift(d, 30, .006)
    src = saw(np.maximum(f0, 30), top=6500) + white(d) * breath
    if rough: src *= 1 + rough * np.sin(2 * np.pi * np.cumsum(f0 * .5) / SR) + rough * .5 * smooth(white(d), 60) * 6
    a, b = VOW[v1], VOW[v2 or v1]; k = np.linspace(0, 1, n) ** .8; out = np.zeros(n)
    for i, (g, q) in enumerate(((1., 6), (.6, 9), (.3, 11))): out += sweep(src, (a[i] * (1 - k) + b[i] * k) * shift, q) * g
    return out
# ---- lots of little bits: rubble, glass, leaves
def bits(d, many, f, tau, late=.35, first=0., soft=0.):
    out = np.zeros(N(d)); at = first + np.minimum(rnd(n=many) ** 2, .99) * (d - first) * .9
    for a in at:
        r = np.exp(rnd(np.log(f[0]), np.log(f[1]))); q = rnd(*tau); L = min(.3, q * 6); g = modal(r, L, [(1, q, 1), (rnd(1.3, 1.9), q * .6, .6), (rnd(2.1, 3.2), q * .4, .35)]) + white(L) * np.exp(-T(L) / (q * .3)) * soft; add(out, g, a, rnd(.25, 1) * np.exp(-a / (d * late)))
    return out
# ---- loops
def loop(x, over=.5):
    """turn a longer take into a seamless loop: the last bit is faded into the first"""
    m = N(over); body = x[:len(x) - m].copy(); k = np.linspace(0, 1, m); body[:m] = body[:m] * np.sqrt(k) + x[len(x) - m:] * np.sqrt(1 - k); return body
