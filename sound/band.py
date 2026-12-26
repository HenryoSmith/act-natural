"""A tiny studio: write parts as notes, play them on real instruments (MuseScore_General, MIT / CC0), mix, and cut a loop with no join.
The loop is played three times over and the middle one kept, so every ring and echo carries round."""
import subprocess, tempfile, os, sys, numpy as np, mido, pyloudnorm as ln
from scipy.signal import fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import dsp
from dsp import SR, T, N, lp, hp, bp, db, white, tone, dec, modal, add
SF = '/usr/share/sounds/sf3/MuseScore_General.sf3'; NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def m(s):
    """'F#4' -> 66"""
    return NAMES[s[0]] + (1 if '#' in s else -1 if 'b' in s[1:] else 0) + 12 * (int(s[-1]) + 1)
class Song:
    def __init__(s, bpm, bars, swing=.5, grid=1., seed=1, turns=1): s.bpm, s.beats, s.swing, s.grid, s.parts, s.names, s.r = bpm, bars * 4, swing, grid, [], [], np.random.default_rng(seed); s.len = s.beats * 60 / bpm; s.turns = turns; s.all = s.len * 3 if turns == 3 else s.len + 3
    def at(s, b):
        """beat -> seconds, with swing on the off-beats (grid 1 = swung 8ths, .5 = swung 16ths)"""
        w = np.floor(b / s.grid); f = b / s.grid - w; f = f * 2 * s.swing if f < .5 else s.swing + (f - .5) * 2 * (1 - s.swing); return (w + f) * s.grid * 60 / s.bpm
    def play(s, notes, prog, gain=0., pan=0., wet=.12, bank=0, drums=False, loose=.006, fx=None, vel=1.):
        """notes: (beat, length, pitch or list, loudness 0-1)"""
        ev = []
        for turn in range(s.turns):
            for b, d, p, v in notes:
                t = s.at(b) + turn * s.len + max(0, s.r.normal(0, loose)) if b or turn else 0; e = max(t + .05, s.at(b + d) + turn * s.len - .01)
                for q in (p if isinstance(p, (list, tuple)) else [p]): q = m(q) if isinstance(q, str) else q; k = int(np.clip((v * vel + s.r.normal(0, .03)) * 127, 8, 127)); ev += [(t, 1, q, k), (e, 0, q, 0)]
        ev.sort(key=lambda e: (e[0], e[1])); mid = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); mid.tracks.append(tr); ch = 9 if drums else 0; tr.append(mido.MetaMessage('set_tempo', tempo=500000))
        if bank: tr.append(mido.Message('control_change', channel=ch, control=0, value=bank))
        tr.append(mido.Message('program_change', channel=ch, program=prog)); now = 0
        for t, on, q, k in ev: tick = int(round(t * 1920)); tr.append(mido.Message('note_on' if on else 'note_off', channel=ch, note=q, velocity=k, time=max(0, tick - now))); now = max(now, tick)
        with tempfile.TemporaryDirectory() as d:
            mid.save(d + '/a.mid'); subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '.6', '-r', str(SR), '-O', 'float', '-T', 'raw', '-F', d + '/a.raw', SF, d + '/a.mid'], check=True, capture_output=True); x = np.fromfile(d + '/a.raw', np.float32).reshape(-1, 2).mean(1).astype(float)
        s.lay(x, gain, pan, wet, fx, ('drums ' if drums else 'inst ') + str(prog))
    def lay(s, x, gain=0., pan=0., wet=.12, fx=None, name='made'):
        n = N(s.all); x = dsp.pad(x, n); x = fx(x) if fx else x; s.parts.append((x[:n], gain, pan, wet)); s.names.append(name)
    def hits(s, beats, sound, gain=0., pan=0., wet=.2, vary=.1):
        """one made sound, placed on beats: (beat, loudness)"""
        x = np.zeros(N(s.all) + SR)
        for turn in range(s.turns):
            for b, v in beats: add(x, sound, s.at(b) + turn * s.len + abs(s.r.normal(0, .004)), v * (1 + s.r.normal(0, vary)))
        s.lay(x, gain, pan, wet)
    def mix(s, secs=1.1, tone_hz=5200, loud=-18., duck=None, top=None, glue=1.1):
        n = N(s.all); dry = np.zeros((n, 2)); send = np.zeros(n)
        Q = ln.Meter(SR); a0, b0 = (N(s.len), N(s.len) * 2) if s.turns == 3 else (0, N(s.len)); s.parts = [(x * db(-23 - Q.integrated_loudness(x[a0:b0])), g, p, w) for x, g, p, w in s.parts]      # every part starts equally loud, so the gains are the mix
        for x, g, p, w in s.parts: a = (p + 1) * np.pi / 4; y = x * db(g); dry[:, 0] += y * np.cos(a) * 1.414; dry[:, 1] += y * np.sin(a) * 1.414; send += y * w
        r = np.random.default_rng(5); k = N(secs); t = np.arange(k) / SR
        for c in (0, 1): ir = lp(r.standard_normal(k) * np.exp(-t / (secs / 5.5)), tone_hz, 1); ir = hp(ir, 260, 1); ir /= np.sqrt((ir ** 2).sum()); dry[:, c] += fftconvolve(np.r_[np.zeros(N(.014 + c * .003)), send], ir)[:n]
        for c in (0, 1): dry[:, c] = hp(dry[:, c], 38, 2) if not top else lp(hp(dry[:, c], 38, 2), top, 2)
        if s.turns == 1:      # played once, with its ring left on the end
            L = N(s.len); Q = ln.Meter(SR); x = dry * db(loud + 4 - Q.integrated_loudness(dry[:L])); x = np.tanh(x * glue) / glue; x = x * db(loud - Q.integrated_loudness(x[:L])); return x * min(1, .93 / np.abs(x).max())
        a, b = N(s.len), N(s.len) * 2; x = dry[a:b].copy(); F = N(.02); k = np.linspace(0, np.pi / 2, F)[:, None]; x[-F:] = dry[b - F:b] * np.cos(k) + dry[a - F:a] * np.sin(k)      # the very end melts into the lead-up to the start
        M = ln.Meter(SR); x = x * db(loud + 4 - M.integrated_loudness(np.vstack([x, x]))); x = np.tanh(x * glue) / glue; x = x * db(loud - M.integrated_loudness(np.vstack([x, x]))); pk = np.abs(x).max(); return x * min(1, .93 / pk)
def snap():
    x = bp(white(.09), 1500, 3400) * np.exp(-T(.09) / .011) * 3 + modal(1850, .09, [(1, .014, .5), (1.52, .01, .3)]); y = np.zeros(N(.12)); add(y, x * .4, 0); add(y, x, .009); return y
def clap():
    y = np.zeros(N(.3))
    for a, g in ((0, .5), (.011, .6), (.021, .7), (.031, 1)): add(y, bp(white(.2), 900, 2600) * np.exp(-T(.2) / (.012 if g < 1 else .06)) * 2.4, a, g)
    return y
def shake(d=.06): e = T(d); return hp(white(d), 5200) * np.minimum(1, e / .012) * np.exp(-e / .022) * 2

from numba import njit
@njit(cache=True)
def _saw(f, ph, sr):
    y = np.zeros(len(f)); p = ph
    for i in range(len(f)):
        d = f[i] / sr; v = 2 * p - 1
        if p < d: q = p / d; v -= q + q - q * q - 1
        elif p > 1 - d: q = (p - 1) / d; v -= q * q + q + q + 1
        y[i] = v; p += d
        if p >= 1: p -= 1
    return y
def saws(f, d, wide=.006, n=3): return sum(_saw(np.full(N(d), f * (1 + wide * k)), (i * .37) % 1, SR) for i, k in enumerate(np.linspace(-1, 1, n))) / n
def pluck(f, d=.5, bright=3200, dark=300, tau=.09, ring=.16, q=1.1):
    e = T(d); return dsp.sweep(saws(f, d), dark + bright * np.exp(-e / tau), q, 'lp') * np.minimum(1, e / .003) * np.exp(-e / ring)
def swell(fs, d, cut=1200): e = T(d); return lp(sum(saws(f, d, .008, 5) for f in fs), cut, 2) * np.clip(e / .35, 0, 1) * np.clip((d - e) / .5, 0, 1)
def hz(p): return 440 * 2 ** (((m(p) if isinstance(p, str) else p) - 69) / 12)
def thump(): e = T(.34); return np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-e / .028)) / SR) * np.exp(-e / .11) + bp(white(.34), 1200, 5000) * np.exp(-e / .003) * .7
def hat(ring=.022): e = T(.3); return hp(white(.3), 7500) * np.exp(-e / ring) * 2
def riser(d): e = T(d); return dsp.sweep(white(d), 400 * (14 ** (e / d)), 1.2, 'bp') * (e / d) ** 2 * 2
def put(s, notes, make, gain, pan=0., wet=.15, fx=None):
    x = np.zeros(N(s.all) + SR * 3); memo = {}
    for turn in range(s.turns):
        for b, d, p, v in notes:
            k = (str(p), round(d, 3)); snd = memo.get(k)
            if snd is None: snd = memo[k] = make(p, d * 60 / s.bpm)
            add(x, snd, s.at(b) + turn * s.len, v)
    s.lay(x, gain, pan, wet, fx)
