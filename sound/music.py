"""The music. Three tunes were written and the game uses visitors. Each is in five stages: 0 the start of a round ... 4 the last 45 seconds, 16 bars each, written to app/src/main/assets/game/music.
python3 sound/music.py [busted visitors invasion]. Needs fluidsynth, the musescore-general-soundfont package (MIT / CC0) and mido. It prints [seconds, one bar] for the table in js/music.js"""
import os, sys, json, subprocess, numpy as np
from band import *
from scipy.io import wavfile; from scipy.signal import lfilter
def bars(first, *each): return [(b + 4 * (first + i), d, p, v) for i, bar in enumerate(each) for b, d, p, v in bar]
def seq(txt, v=.7):
    out = []
    for w in txt.split(','): q = w.split(); out.append((float(q[0]), float(q[2]) if len(q) > 2 else .45, q[1].split('+') if '+' in q[1] else q[1], float(q[3]) if len(q) > 3 else v))
    return out
rep = lambda bar, n: [bar] * n; up8 = lambda notes, k=12: [(b, d, [m(q) + k for q in p] if isinstance(p, list) else (m(p) if isinstance(p, str) else p) + k, v) for b, d, p, v in notes]
LOUD = [-20, -19.5, -19, -18.5, -18]
K, SN, SIDE, CH, OH, RIDE, PED, CRASH, TAMB = 36, 38, 37, 42, 46, 51, 44, 49, 54
fill = [(2, .2, SN, .6), (2.5, .2, SN, .7), (3, .2, SN, .8), (3.25, .2, SN, .7), (3.5, .2, SN, .9), (3.75, .2, SN, .8)]

def busted(st, second, last):
    s = Song([98, 107, 117, 128, 142][st], 8, swing=.54, grid=.5, seed=14 + st + 40 * second); R = ('C D Bm Em C D G G' if second else 'G Em C D G Em C D').split(); root = dict(G='G2', Em='E2', C='C2', D='D2', Bm='B1'); lead = {'GEm': 'F#2', 'EmC': 'D2', 'CD': 'C2', 'DG': 'F#2', 'DC': 'D2', 'DBm': 'C2', 'BmEm': 'D2', 'GG': 'D2', 'GC': 'B1'}
    B = []
    for i, c in enumerate(R): r = m(root[c]); l = lead[c + R[(i + 1) % 8]]; B.append([(0, 1.2, r, .85), (2.5, .9, r + 7, .7)] if st == 0 else [(0, .4, r, .9), (.75, .2, r, .6), (1.5, .2, r + 12, .75), (2.25, .2, r, .6), (2.5, .35, r + 7, .75), (3.25, .15, r, .5), (3.5, .3, l, .75)] if st < 4 else [(k * .5, .3, r + (12 if k % 2 else 0), .85 if k % 2 == 0 else .7) for k in range(7)] + [(3.5, .3, l, .8)])
    s.play(bars(0, *B), 32 if st == 0 else 33, -1, 0, .04, fx=lambda x: x + .35 * np.tanh(bp(x, 400, 2500) * 6) * .3)
    H = [seq(x, .8) for x in ['0 D5 .2, .5 D5 .2, .75 E5 .2, 1.5 D5 .3, 2 B4 .3, 2.5 A4 .3, 3 B4 .3, 3.5 G4 .3', '0 B4 .2, .5 B4 .2, .75 D5 .2, 1.5 B4 .3, 2 A4 .3, 2.5 G4 .3, 3 E4 .4', '0 E5 .2, .5 E5 .2, .75 G5 .2, 1.5 E5 .3, 2 D5 .3, 2.5 C5 .3, 3 D5 .3, 3.5 E5 .3', '0 D5 .3, .75 E5 .2, 1.5 F#5 .3, 2 A5 .6']]; H = H * 2; H[7] = seq('0 F#5 .2, .5 E5 .2, .75 D5 .3, 1.5 A4 .3, 2 B4 .3, 2.5 C5 .3, 3 D5 .5', .8); hook = bars(0, *H)
    V = {'G': 'G3 B3 D4', 'Em': 'G3 B3 E4', 'C': 'G3 C4 E4', 'D': 'F#3 A3 D4', 'Bm': 'F#3 B3 D4'}
    if not second: s.play(hook, 12, 0, -.2, .18); (st >= 3) and s.play(up8(hook), 13, -8 if st == 3 else -4, .3, .2)
    else:
        W = bars(0, *[seq(x, .7) for x in ['0 E5 1.4, 1.5 G5 .4, 2 E5 .9, 3 D5 .9', '0 D5 1.4, 1.5 F#5 .4, 2 D5 .9, 3 A4 .9', '0 B4 .9, 1 D5 .9, 2 F#5 1.4, 3.5 E5 .4', '0 E5 2.2, 3 B4 .4, 3.5 D5 .4', '0 E5 1.4, 1.5 G5 .4, 2 A5 .9, 3 G5 .9', '0 F#5 1.4, 1.5 E5 .4, 2 D5 .9, 3 A4 .9', '0 G5 .4, .5 G5 .2, .75 A5 .2, 1.5 G5 .3, 2 E5 .3, 2.5 D5 .3, 3 G5 .7', '0 D5 .4, .5 E5 .4, 1.5 G5 .4, 2 B5 1.4']])
        s.play(W, 78 if st >= 2 else 12, 0, .1 if st >= 2 else -.2, .3 if st >= 2 else .18, loose=.01); (st == 4) and s.play(W, 61, -2, -.15, .2)
        arp = {'C': 'E4 G4 C5', 'D': 'F#4 A4 D5', 'Bm': 'D4 F#4 B4', 'Em': 'E4 G4 B4', 'G': 'D4 G4 B4'}; (st >= 2) and s.play(bars(0, *[[(k * .25, .2, arp[c].split()[[0, 1, 2, 1, 2, 0, 1, 2][k % 8]], .6 if k % 4 == 0 else .42) for k in (range(16) if st == 4 else (0, 1, 3, 4, 6, 7, 9, 11, 12, 14))] for c in R]), 12, -6 if st == 2 else -4, -.3, .15)
    if st: s.play(bars(0, *[[(b, .14, V[c].split(), v) for b, v in ((.5, .6), (1.25, .45), (1.75, .5), (2.75, .55), (3.5, .6))] for c in R]), 28, -9, .45, .1)
    hit = lambda c, *bs: [(b, .22, [m(n) + 12 for n in V[c].split()], .85) for b in bs]
    if st >= 3: s.play(bars(0, *[hit(c, *(((0, .75) if i % 2 == 0 else (2.5, 3, 3.5)))) for i, c in enumerate(R)]), 61, -4 if st == 3 else -6, .15, .2)
    if st == 0: s.hits([(b * 4 + k, .9) for b in range(8) for k in (1, 3)], snap(), -6, -.1, .35)
    else:
        kit = [(0, .2, K, .9), (.75, .2, K, .5), (2.25, .2, K, .6), (2.5, .2, K, .85), (1, .2, SN, .75), (3, .2, SN, .8)] if st < 4 else [(k, .2, K, .9) for k in range(4)] + [(1, .2, SN, .8), (3, .2, SN, .85), (2.75, .2, K, .5)]; s.play(bars(0, *rep(kit, 7), kit[:3] + fill), 8, [0, -6, -4, -3, -2][st], 0, .06, drums=True)
        if st >= 2: s.play(bars(0, *rep([(k * .25, .1, CH, .55 if k % 4 == 2 else .4 if k % 2 == 0 else .24) for k in range(16)] + ([(k + .5, .15, OH, .55) for k in range(4)] if st == 4 else []), 8)), 8, -14 if st == 2 else -12, .25, .04, drums=True); s.hits([(b * 4 + k, 1) for b in range(8) for k in (1, 3)], clap(), -7, -.05, .2)
        if st == 4: s.play(bars(0, *rep([(k * .5, .1, TAMB, .7 if k % 2 else .45) for k in range(8)], 8)), 0, -13, -.4, .1, drums=True)
    s.hits([(k * .5 + .25 * (st > 0), .8 if k % 2 else .55) for k in range(64)], shake(), -15 if st == 0 else -17, -.5, .05); return s, s.mix(.8, loud=LOUD[st])

def visitors(st, second, last):
    bpm = [88, 100, 114, 129, 146][st]; s = Song(bpm, 8, swing=.52, seed=25 + st + 40 * second); R = ('Em G C Am Em C B B' if second else 'Em Em C C Am Am B B').split(); root = dict(Em='E2', C='C3', Am='A2', B='B2', G='G2'); third = dict(Em=3, C=4, Am=3, B=4, G=4)
    trem = lambda x: np.tanh(x * 5) / 4 * (1 - .32 * (.5 + .5 * np.sin(2 * np.pi * (bpm / 60 * 4) * np.arange(len(x)) / SR)))
    if st: s.play(bars(0, *[[(k * .5, .55, m(root[c]) + [0, 7, 12, 7, third[c], 7, 12, 7][k], .8 if k in (0, 4) else .62) for k in range(8)] for c in R]), 27, [0, -4, -4, -3, -2][st], -.3, .3, fx=trem)
    low = lambda c: m(root[c]) - (12 if c in ('C', 'Am', 'B') else 0); s.play(bars(0, *[[(0, 3.4, low(c), .8)] if st == 0 else [(0, .9, low(c), .85), (1.5, .4, low(c), .6), (2, .9, low(c) + 7, .75), (3.5, .4, low(c), .6)] if st < 4 else [(k * .5, .4, low(c) + (7 if k in (5, 6) else 0), .85 if k % 2 == 0 else .65) for k in range(8)] for c in R]), 32 if st < 3 else 34, -3, 0, .05, fx=lambda x: x + .4 * np.tanh(bp(x, 250, 1800) * 6) * .3)
    V = dict(Em='G3 B3 E4', C='G3 C4 E4', Am='A3 C4 E4', B='A3 D#4 F#4', G='G3 B3 D4')
    if st >= 2: s.play(bars(0, *[[(b, .16, V[c].split(), .6) for b in ((1, 2.5, 3) if st < 4 else (.5, 1.5, 2.5, 3.5))] for c in R]), 16, -10, .4, .2)
    line = ('0 G5 3, 3 F#5 .5, 3.5 E5 .5, 4 D5 2, 6 B4 2, 8 E5 2, 10 G5 2, 12 A5 3, 15 G5 1, 16 G5 2, 18 E5 2, 20 C5 2, 22 E5 2, 24 D#5 2, 26 F#5 2, 28 B5 3.4' if second else '0 B4 2, 2 E5 2, 4 G5 3, 7 F#5 1, 8 G5 2, 10 E5 2, 12 C5 4, 16 E5 2, 18 C5 1, 19 B4 1, 20 A4 3, 23 C5 1, 24 B4 2, 26 D#5 2, 28 F#5 3.6'); n = N(s.all); f = np.zeros(n); amp = np.zeros(n)
    for w in line.split(','): b, p, d = w.split(); i = N(s.at(float(b))); j = min(n, N(s.at(float(b) + float(d)))); f[i:] = hz(p); amp[i:j] = 1
    lf = np.log(np.maximum(f, 100)); k = 1 - np.exp(-1 / (.045 * SR)); g = lfilter([k], [1, k - 1], lf, zi=[lf[0] * (1 - k)])[0]; g = lfilter([k], [1, k - 1], g, zi=[g[0] * (1 - k)])[0]; amp = lp(amp, 4, 1).clip(0); t = np.arange(n) / SR; vib = np.sin(2 * np.pi * 5.6 * t + .8 * np.sin(2 * np.pi * .7 * t)); ph = 2 * np.pi * np.cumsum(np.exp(g) * (1 + .011 * vib)) / SR
    s.lay((np.sin(ph) + .22 * np.sin(2 * ph) + .1 * np.sin(3 * ph) + .03 * np.sin(4 * ph)) * amp * (.9 + .1 * vib) * .12, 0, .08, .5)
    s.play([(b * 4 + k * .25, .12, ['E5', 'B5', 'G5', 'D6', 'E6', 'B5'][(k * 5 + b) % 6], .4) for b in (1, 3, 5, 7) for k in range(8, 16)], 80, -17, -.6, .5)
    if st: s.play(bars(0, *rep([(0, .2, 61, .8), (.5, .2, 60, .5), (.75, .2, 60, .45), (1, .2, 61, .6), (1.5, .2, 60, .75), (2, .2, 61, .7), (2.5, .2, 60, .5), (3, .2, 60, .75), (3.25, .2, 60, .5), (3.5, .2, 61, .7)], 8)), 0, -7 if st < 3 else -11, .3, .15, drums=True)
    toms = [(0, .3, K, .7), (1, .2, SN, .6), (2, .2, 47, .8), (2.5, .2, 47, .8), (3, .2, 45, .85), (3.5, .2, 43, .9)]
    if st == 2: s.play(bars(0, *rep([(0, .3, K, .7), (1.5, .3, K, .5), (2, .3, K, .6), (1, .2, SIDE, .6), (3, .2, SIDE, .65)], 7), toms), 0, -6, 0, .12, drums=True)
    if st >= 3: s.play(bars(0, *rep([(0, .3, K, .85), (2, .3, K, .8), (2.5, .2, K, .6), (1, .2, SN, .8), (1.5, .2, SN, .5) if st == 4 else (3.5, .2, K, .4), (3, .2, SN, .85)] + [(k * .5, .2, RIDE, .55 if k % 2 == 0 else .4) for k in range(8)], 7), toms), 0, [0, 0, 0, -4, -2][st], 0, .1, drums=True)
    if st == 4: s.play(bars(0, *[[(b, .25, [m(q) for q in V[c].split()], .85) for b in ((0, 1.5) if i % 2 == 0 else (2.5, 3, 3.5))] for i, c in enumerate(R)]), 61, -5, -.2, .2)
    s.hits([(k * .5, .9 if k % 2 else .55) for k in range(64)], shake(), -14 if st == 0 else -17, -.4, .1); return s, s.mix(1.7, 4200, loud=LOUD[st])

def invasion(st, second, last):
    s = Song([98, 108, 118, 129, 142][st], 8, seed=36 + st + 40 * second); R = ('C D Em G C D Em D' if second else 'Em C G D Em C G D').split(); root = dict(Em='E2', C='C2', G='G2', D='D2'); tri = dict(Em='E4 G4 B4', C='E4 G4 C5', G='D4 G4 B4', D='F#4 A4 D5'); open_ = [900, 1500, 2300, 3200, 4600][st]
    pump = lambda x: x * (1 - (.55 if st >= 2 else 0) * np.exp(-((np.arange(len(x)) / SR) % (60 / s.bpm)) / .09))
    put(s, bars(0, *[[(0, 4, c, .5)] for c in R]), lambda c, d: swell([hz(q) / 2 for q in tri[c].split()] + [hz(tri[c].split()[1])], d + .3, 700 + open_ * .25), [-6, -9, -10, -11, -11][st], 0, .3, pump)
    pat = [0, 1, 2, 1, 3, 2, 1, 2] if st else [0, 2, 1, 2]; step = .25 if st else .5; tone_ = lambda c, i: m(tri[c].split()[i % 3]) + 12 * (i // 3)
    put(s, bars(0, *[[(k * step, step, tone_(c, pat[k % len(pat)]), .8 if k % 4 == 0 else .55) for k in range(int(4 / step))] for c in R]), lambda p, d: pluck(hz(p), .55, open_, 250, .07, .15), [0, -1, -3, -6, -6][st], -.3, .3)
    bas = lambda p, d: pluck(hz(p), max(.18, d), 1100 + open_ * .2, 180, .08, .22 if d < .5 else 1.1) + .8 * np.sin(2 * np.pi * hz(p) * T(max(.18, d))) * dec(max(.18, d), .3 if d < .5 else 1.2, .004)
    lead = dict(Em='D2', C='D2', G='F#2', D='D2'); put(s, bars(0, *[[(0, 1.8, root[c], .8), (2.5, 1.2, root[c], .6)] if st == 0 else [(b, .3, root[c], .85) for b in (0, .75, 1.5, 2.5, 3.25)] if st == 1 else [(k * .5 + (.0 if st == 4 else 0), .28, m(root[c]) + (12 if k in (3, 7) else 0), .85 if k % 2 else .6) for k in range(8)] for c in R]), bas, -2, 0, .03, pump)
    H = ['0 B4 .6, .75 D5 .6, 1.5 E5 .9, 2.5 D5 .4, 3 B4 .8', '0 G4 .6, .75 B4 .6, 1.5 C5 .9, 2.5 B4 .4, 3 G4 .8', '0 B4 .6, .75 D5 .6, 1.5 G5 .9, 2.5 E5 .4, 3 D5 .8', '0 A4 .6, .75 D5 .6, 1.5 F#5 .9, 2.5 E5 .4, 3 D5 .8']; H = [seq(x, .7) for x in H * 2]; H[7] = seq('0 D5 .6, .75 E5 .6, 1.5 F#5 .9, 2.5 A5 1.3', .75); H = [seq(x, .7) for x in ['0 E5 .9, 1 D5 .4, 1.5 C5 .4, 2 E5 .9, 3 G5 .9', '0 F#5 .9, 1 E5 .4, 1.5 D5 .4, 2 A4 1.6', '0 B4 .6, .75 E5 .6, 1.5 G5 .9, 2.5 F#5 .4, 3 E5 .8', '0 D5 1.4, 1.5 B4 .4, 2 D5 1.6', '0 E5 .9, 1 D5 .4, 1.5 C5 .4, 2 G5 .9, 3 A5 .9', '0 F#5 1.4, 1.5 A5 .4, 2 F#5 .9, 3 D5 .9', '0 E5 .4, .5 G5 .4, 1 B5 .9, 2 A5 .4, 2.5 G5 .4, 3 E5 .8', '0 D5 .6, .75 E5 .6, 1.5 F#5 .9, 2.5 A5 1.3']] if second else H; hook = bars(0, *H)
    if st >= 2:
        sing = lambda p, d: lp(saws(hz(p), d + .12, .007, 3), 1500 + open_ * .7, 2) * np.clip(T(d + .12) / .012, 0, 1) * np.clip((d + .12 - T(d + .12)) / .1, 0, 1)
        put(s, hook, sing if st >= 3 else lambda p, d: pluck(hz(p), .8, 2600, 500, .16, .3), 0, .1, .3)
    if st == 4: put(s, up8(hook), lambda p, d: pluck(hz(p), .6, 5200, 600, .1, .2), -6, .35, .35)
    if st: s.hits([(b * 4 + k, 1 if k in (0, 2) else .9) for b in range(8) for k in ((0, 2.5) if st == 1 else range(4))], thump(), [0, -5, -3, -2, -1][st], 0, .03, .03)
    if st: s.hits([(b * 4 + k, 1) for b in range(8) for k in (1, 3)], snap() if st == 1 else clap(), -8 if st == 1 else -6, -.05, .25)
    if st == 0: s.hits([(b * 4 + k, .9) for b in range(8) for k in (3,)], snap(), -8, 0, .5)
    if st >= 2: s.hits([(k * .25, [.4, .25, .9, .3][k % 4]) for k in range(128)], hat(), -14, .3, .04)
    if st >= 3: s.hits([(k + .5, .9) for k in range(32)], hat(.09), -12 if st == 3 else -10, -.25, .06)
    if st >= 2 and last: s.play(bars(0, *rep([], 7), fill), 24, -8, 0, .15, drums=True)
    if last and st < 4: s.hits([(28, 1)], riser(4 * 60 / s.bpm), -9, 0, .2)
    return s, s.mix(1.2, 5000, loud=LOUD[st])

ALL = dict(busted=busted, visitors=visitors, invasion=invasion)
EDGE = .15      # each file carries a little of itself before and after, so the join is never at the edge of the file
if __name__ == '__main__':
    from scipy.signal import resample_poly
    here = os.path.dirname(os.path.abspath(__file__)); out = here + '/../app/src/main/assets/game/music'; os.makedirs(out, exist_ok=True); table = {}
    for k in sys.argv[1:] or ['visitors']:
        table[k] = []
        for st in range(5):
            first = st in (2, 4); parts = [ALL[k](st, h, i == 1) for i, h in enumerate((first, not first))]; L = [N(s.len) for s, _ in parts]; n = sum(L); x = np.zeros((n, 2)); a = 0
            for (s, y), l in zip(parts, L): idx = (a + np.arange(len(y))) % n; np.add.at(x, idx, y); a += l      # what rings over the end carries on at the start
            pk = np.abs(x).max(); x *= min(1, .93 / pk); e = N(EDGE); y = resample_poly(np.vstack([x[-n:][n - e:], x, x[:e]]), 2, 3, axis=0); f = f'{out}/{k}-{st}.mp3'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', '32000', '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k', '-map_metadata', '-1', f], input=y.astype(np.float32).tobytes(), check=True)
            table[k].append([round(n / SR, 5), round(parts[0][0].len / 8, 5)]); print(k, st, table[k][-1], 'peak', round(pk, 2), os.path.getsize(f) // 1024, 'KB', flush=True)
        json.dump(table[k], open(f'/tmp/{k}.table', 'w'))
