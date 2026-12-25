"""Sounds that go on and on: engines passing over, water, fire, stages, and a quiet background for each map. All of them join up with no gap."""
from dsp import *
from effects import S as FX, _crowd
L = {}
def lp_(name, level=0.):
    def reg(fn): seed(sum(map(ord, name)) * 17 + 3); L[name] = (fn(), level); return fn
    return reg
def cyc(d, f): return max(1, round(f * d)) / d                 # the nearest pitch that fits the loop a whole number of times
def hum(d, f, hs, wobble=0., rate=1.):
    f = cyc(d, f); t = T(d); r = cyc(d, rate); ph = wobble * np.sin(2 * np.pi * r * t); return sum(g * np.sin(2 * np.pi * f * h * t + h * ph + rnd(0, 6.28)) for h, g in hs)
def bed(d, slope, *band, o=2):
    x = coloured(d + 1., slope); x = bp(x, *band, o) if len(band) == 2 else x; return loop(x, 1.)
def slow(d, n, lo, hi):
    """a slow swell that joins up: a few whole waves added together"""
    t = T(d); x = sum(np.sin(2 * np.pi * k / d * t + rnd(0, 6.28)) / k ** .5 for k in range(1, n + 1)); x = (x - x.min()) / (x.max() - x.min()); return lo + (hi - lo) * x
def ticks(d, every): n = round(d / every); return [i * d / n for i in range(n)]
def wide(l, r=None): return np.stack([l, r if r is not None else l], 1)

# ================= things that go past =================
@lp_('jet')
def _(): d = 3.; return bed(d, -4, 90, 1500) * 1.5 + bed(d, -2, 1800, 5200) * .35 + hum(d, 1480, [(1, .035), (1.52, .025), (2.13, .012)], .8, 1) + hum(d, 118, [(1, .12), (2, .08), (3, .05)], .5, 2)
@lp_('prop')            # a little plane
def _(): d = 2.; t = T(d); r = cyc(d, 27); am = .55 + .45 * np.abs(np.sin(np.pi * r * t)) ** .6; return (hum(d, 108, [(1, .5), (2, .45), (3, .3), (4, .24), (5, .16), (7, .1), (9, .06)], .35, 3) + bed(d, -3, 300, 2600) * .35) * am
@lp_('fighter')         # an old fighter: a hard, throaty engine
def _(): d = 2.; t = T(d); r = cyc(d, 36); am = .5 + .5 * np.abs(np.sin(np.pi * r * t)) ** .5; x = hum(d, 128, [(.5, .35), (1, .6), (1.5, .35), (2, .5), (3, .36), (4, .3), (5, .2), (6, .16), (8, .1)], .5, 4); return np.tanh(x * 1.4) * am + bed(d, -3, 500, 3200) * .3 + hum(d, 940, [(1, .05), (2, .02)], 1.2, 2)
@lp_('bomber')          # four engines, not quite in step
def _(): d = 4.; x = sum(np.tanh(hum(d, f, [(1, .5), (2, .5), (3, .34), (4, .26), (5, .16), (6, .1), (8, .06)], .3, 2) * 1.3) for f in (71.5, 72.25, 73.25, 70.75)) * .4; return x * (1 + .12 * np.sin(2 * np.pi * cyc(d, .75) * T(d))) + bed(d, -4, 150, 1300) * .4
@lp_('heli')
def _():
    d = 2.; out = np.zeros(N(d)); ts = ticks(d, 1 / 10.5)
    for a in ts: addwrap(out, lp(brown(.09), 620) * dec(.09, .018, .004) * 3.2 + bp(white(.09), 700, 2100) * dec(.09, .009, .002) * .9, a, 1)
    return out + hum(d, 640, [(1, .03), (2.02, .02)], .6, 2) + bed(d, -3, 300, 2200) * .22
@lp_('hover')           # flying cars
def _(): d = 3.; t = T(d); x = hum(d, 164, [(1, .5), (2, .28), (3, .2), (4, .1)], 1.4, 5) + hum(d, 165.3, [(1, .5), (2, .22), (3, .15)], 1.1, 4) + hum(d, 660, [(1, .06), (1.5, .04)], 2, 3); return x * (.8 + .2 * np.sin(2 * np.pi * 2 / d * 3 * t)) + bed(d, -2, 900, 3600) * .3
@lp_('blimp')
def _(): d = 3.; return hum(d, 82, [(1, .5), (2, .42), (3, .26), (4, .16), (5, .08)], .5, 2) * (.8 + .2 * np.abs(np.sin(np.pi * cyc(d, 9) * T(d)))) + bed(d, -5, 120, 900) * .35
def _chirp(f, n, up): 
    out = np.zeros(N(.09 * n + .1)); 
    for i in range(n): q = f * rnd(.92, 1.08); k = rnd(.05, .08); add(out, tone(curve(k, (0, q), (k * .5, q * (1.28 if up else .82)), (k, q * (1.02 if up else 1.1)))) * bell_env(k, .008, k * .6), i * .09)
    return out
@lp_('birds')
def _():
    d = 5.; out = np.zeros(N(d))
    for a in (0.1, .75, 1.2, 2.05, 2.6, 3.4, 3.9, 4.5): addwrap(out, _chirp(rnd(2600, 4300), int(rnd(2, 6)), rnd() < .5), a, rnd(.35, 1))
    return out
@lp_('crows')
def _(): d = 7.; out = np.zeros(N(d)); [addwrap(out, FX['caw'][0], a, g) for a, g in ((.4, 1), (2.7, .5), (4.6, .75))]; return out + bed(d, -3, 200, 900) * .01
@lp_('bats')
def _():
    d = 3.; out = np.zeros(N(d))
    for a in rnd(0, d, 26): k = rnd(.02, .045); addwrap(out, tone(curve(k, (0, rnd(6800, 9000)), (k, rnd(4300, 5600)))) * bell_env(k, .004, k * .6), a, rnd(.3, 1))
    fl = bed(d, -2, 500, 2300) * (np.abs(np.sin(np.pi * cyc(d, 13) * T(d))) ** 3); return out * .6 + fl * 1.2
@lp_('sparkle')         # a unicorn's trail
def _():
    d = 4.; out = np.zeros(N(d)); sc = (1568, 1760, 2093, 2349, 2637, 3136, 3520, 4186)
    for i, a in enumerate(ticks(d, .125)): addwrap(out, modal(sc[int(rnd(0, 8))], .6, [(1, .16, 1), (2.76, .05, .25)]), a + rnd(0, .03), rnd(.15, 1))
    return out
@lp_('sleigh')
def _():
    d = 3.; out = np.zeros(N(d))
    for i, a in enumerate(ticks(d, .1875)):
        for _j in range(9): addwrap(out, modal(rnd(3300, 7600), .22, [(1, rnd(.02, .07), 1), (1.7, .02, .4)]), a + rnd(0, .035), rnd(.2, 1) * (1 if i % 2 == 0 else .45))
    return out
@lp_('flap')            # big wings
def _(): d = 2.4; out = np.zeros(N(d)); [addwrap(out, sweep(pink(.42) * 2, curve(.42, (0, 260), (.14, 980), (.42, 240)), .9) * bell_env(.42, .1, .28), a, 1) for a in ticks(d, .6)]; return out
@lp_('train')
def _():
    d = 3.2; x = hum(d, 212, [(1, .22), (2, .16), (3, .07)], .9, 2) + bed(d, -3, 200, 2400) * .5; c = np.zeros(N(d)); [addwrap(c, modal(330, .12, [(1, .02, 1), (2.3, .012, .7)]) + bp(white(.12), 500, 2600) * dec(.12, .012, .001), a + b, g) for a in ticks(d, .8) for b, g in ((0, 1), (.11, .75))]; return x + c * .6
@lp_('cart')
def _(): d = 2.; return hum(d, 236, [(1, .4), (2, .2), (3, .09)], .5, 3) + hum(d, 238.5, [(1, .25), (2, .1)], .4, 2) + bed(d, -2, 700, 2600) * .3
@lp_('feet')            # your crowd's little footsteps
def _():
    d = 3.; out = np.zeros(N(d))
    for a in rnd(0, d, 120): addwrap(out, lp(bp(white(.05), 260, rnd(1100, 2600)), 3000) * dec(.05, .007, .0015), a, rnd(.25, 1))
    return out

@lp_('stream')          # the whoosh under a big sweep: air rolling round you, over and over, with a warm note in it
def _():
    d = 4.; out = np.zeros(N(d)); k = 1.3
    for i, a in enumerate(ticks(d, .4)): x = sweep(coloured(k, -3), curve(k, (0, 380), (k * .45, 1500 + 260 * (i % 3)), (k, 420)), .9) * np.sin(np.pi * T(k) / k) ** 2; addwrap(out, x, a, 1 if i % 2 else .8)
    return lp(out, 3200, 1) + hum(d, 220, [(1, .05), (1.5, .045), (2, .04), (3, .02)], .3, .5) * (.75 + .25 * np.sin(2 * np.pi * .5 * T(d)))
@lp_('lift')            # the ship drawing everybody up: air that never stops rising
def _():
    d = 4.; out = np.zeros(N(d)); k = 1.6; t = T(k); w = np.sin(np.pi * t / k) ** 2
    for a in ticks(d, .4): addwrap(out, sweep(coloured(k, -3), curve(k, (0, 300), (k, 3000)), 1.1) * w, a, 1); addwrap(out, tone(curve(k, (0, 165), (k, 660))) * w ** 1.5, a, .10); addwrap(out, tone(curve(k, (0, 247.5), (k, 990))) * w ** 1.5, a, .05)
    return lp(out, 3600, 1)

# ================= places you walk past =================
@lp_('water')
def _():
    d = 4.; out = bed(d, -1.5, 700, 6500) * .5 * slow(d, 6, .7, 1.1) + bed(d, -4, 200, 900) * .4
    for a in rnd(0, d, 90): k = rnd(.02, .06); q = rnd(500, 1700); addwrap(out, tone(curve(k, (0, q), (k, q * rnd(1.2, 1.8)))) * bell_env(k, .004, k * .7), a, rnd(.02, .12))
    return out
@lp_('fire')
def _():
    d = 4.; out = bed(d, -5, 80, 700) * .7 * slow(d, 9, .5, 1.1)
    for a in rnd(0, d, 130): k = rnd(.004, .02); addwrap(out, bp(white(.05), rnd(900, 2500), rnd(3500, 8500)) * dec(.05, k, .0003), a, rnd(.1, 1) ** 2 * 1.6)
    return out
def _beat(bpm, root, chords, bass, shift=0):
    b = 60 / bpm; d = b * 16; out = np.zeros(N(d)); st = 2 ** (shift / 12)
    kick = drive(tone(curve(.34, (0, 170), (.03, 68), (.34, 45))) * dec(.34, .1, .001) * 1.4, 1.5) + bp(white(.34), 1500, 5000) * dec(.34, .003, .0003) * .5; hat = hp(white(.09), 6500) * dec(.09, .02, .0005); clap = bp(white(.2), 900, 3600) * dec(.2, .045, .001)
    for i in range(16): addwrap(out, kick, i * b, 1.); addwrap(out, hat, (i + .5) * b, .5); (i % 4 in (1, 3)) and addwrap(out, clap, i * b, .55)
    for i in range(64): i % 4 == 2 or addwrap(out, hat, i * b / 4, .13)
    for i, n in enumerate(bass * (64 // len(bass))):
        if n is not None: q = root * st * 2 ** (n / 12); addwrap(out, sweep(saw(q, b / 4 * .95, 2400), curve(b / 4 * .95, (0, 1300), (b / 4 * .95, 380)), 1.6, 'lp') * bell_env(b / 4 * .95, .004, .04), i * b / 4, .8)
    for i in range(4):
        for off in (.5, 1.25, 2.5, 3.25):
            for n in chords[i]: q = root * 4 * st * 2 ** (n / 12); addwrap(out, sweep(saw(q, .24, 4500) + saw(q * 1.006, .24, 4500), curve(.24, (0, 2800), (.24, 600)), 1.2, 'lp') * bell_env(.24, .005, .17), (i * 4 + off) * b, .16)
    return out
@lp_('stage')
def _(): return _beat(124, 55., [(0, 3, 7, 10), (0, 3, 8, 12), (-2, 3, 7, 10), (-2, 2, 5, 10)], [0, None, 0, 0, None, 0, None, 3, 0, None, 0, 0, None, -2, None, 5])
@lp_('rave')
def _(): return _beat(132, 49., [(0, 7, 12, 15), (0, 7, 12, 15), (-4, 3, 8, 12), (-2, 5, 10, 14)], [None, None, 0, 0, None, None, 0, 12, None, None, 0, 0, None, None, 3, 10])
@lp_('organ')           # a fairground organ, with a little waltz of its own
def _():
    b = .36; tune = [(0, 76, 1), (1, 79, .5), (1.5, 81, .5), (2, 79, 1), (3, 76, 1), (4, 72, 1.5), (6, 74, 1), (7, 77, .5), (7.5, 79, .5), (8, 77, 1), (9, 74, 1), (10, 71, 1.5), (12, 72, 1), (13, 76, 1), (14, 79, 1), (15, 84, 1), (16, 83, .5), (16.5, 81, .5), (17, 79, 1), (18, 77, 1), (19, 74, 1), (20, 71, 1), (21, 72, 2.2)]
    d = b * 24; out = np.zeros(N(d)); mid = lambda m: 440 * 2 ** ((m - 69) / 12); pipe = lambda q, k: (tone(q, k) + .45 * tone(q * 2, k) + .22 * tone(q * 3, k) + .1 * tone(q * 4, k) + bp(white(k), q * .9, q * 2.4) * .12) * bell_env(k, .025, .05) * wob(k, 6.5, .12)
    for a, m, k in tune: addwrap(out, pipe(mid(m), k * b * .93), a * b, .5)
    for i, (lo, ch) in enumerate((((48, (64, 67)), (48, (64, 67)), (50, (65, 69)), (43, (65, 71)), (48, (64, 67)), (52, (67, 72)), (43, (65, 71)), (48, (64, 67))))):
        addwrap(out, pipe(mid(lo), b * .8), i * 3 * b, .55); [addwrap(out, pipe(mid(m), b * .4), (i * 3 + j) * b, .2) for j in (1, 2) for m in ch]
    return out
@lp_('arcade')
def _():
    d = 6.; out = np.zeros(N(d))
    for a in (0., .7, 1.9, 2.6, 3.5, 4.4, 5.2):
        q = rnd(420, 980); k = int(rnd(0, 4)); 
        if k == 0: addwrap(out, square(curve(.28, (0, q), (.28, q * 2.6)), top=5200) * bell_env(.28, .004, .08), a, .4)
        elif k == 1: [addwrap(out, square(q * r, .07, 5200) * bell_env(.07, .003, .03), a + i * .075, .4) for i, r in enumerate((1, 1.25, 1.5, 2))]
        elif k == 2: addwrap(out, square(curve(.34, (0, q * 2.4), (.34, q * .5)), top=5200) * bell_env(.34, .004, .1), a, .36)
        else: [addwrap(out, square(q * (1.5 if i % 2 else 1), .05, 5200) * bell_env(.05, .003, .02), a + i * .06, .36) for i in range(6)]
    return out
@lp_('bubble')
def _():
    d = 3.; out = bed(d, -4, 90, 420) * .5
    for a in rnd(0, d, 34): k = rnd(.05, .13); q = rnd(130, 460); addwrap(out, tone(curve(k, (0, q), (k, q * rnd(1.6, 2.6)))) * bell_env(k, .012, k * .5), a, rnd(.25, 1))
    return out
@lp_('rumble')          # a volcano muttering
def _(): d = 5.; x = bed(d, -6, 40, 260) * 2.2 * slow(d, 7, .4, 1.2); return np.tanh(x * 1.6) + bed(d, -2, 900, 4200) * .12 * slow(d, 5, .3, 1)
@lp_('mill')
def _(): d = 4.; out = np.zeros(N(d)); [addwrap(out, sweep(pink(.8) * 2, curve(.8, (0, 220), (.3, 720), (.8, 240)), .9) * bell_env(.8, .25, .5), a, 1) for a in ticks(d, 1.)]; addwrap(out, FX['creak'][0], .7, .5); addwrap(out, FX['creak'][0], 2.9, .3); return out
@lp_('coaster')         # rattling up, everybody screaming down
def _():
    d = 8.; out = np.zeros(N(d)); [addwrap(out, modal(420, .1, [(1, .012, 1), (2.6, .008, .7)]) + bp(white(.1), 700, 3200) * dec(.1, .006, .0006), a, .5) for a in np.arange(0, 3.6, .15)]; addwrap(out, sweep(pink(4.) * 2, curve(4., (0, 260), (1.2, 1900), (2.4, 900), (3., 1700), (4., 300)), 1.) * bell_env(4., .7, 1.2), 3.7, .8)
    for i in range(7): addwrap(out, FX[f'scream{i % 4 + 1}'][0], 4.1 + rnd(0, 1.8), rnd(.12, .3))
    return out
@lp_('factory')
def _():
    d = 3.; out = bed(d, -4, 100, 800) * .5; [addwrap(out, modal(210, .4, [(1, .05, 1), (2.7, .05, .7), (4.6, .03, .5)]) + lp(brown(.4), 900) * dec(.4, .04) * 1.5, a, .8) for a in ticks(d, 1.)]; [addwrap(out, hp(white(.3), 2500) * bell_env(.3, .02, .25), a + .45, .3) for a in ticks(d, 1.)]; return out

# ================= the background on each map (stereo) =================
def far(x, hz=1400): return lp(x, hz, 1)
def put(o, x, at, g, pan=0.):
    """pan -1 left to 1 right"""
    a = (pan + 1) * np.pi / 4; [addwrap(o[c], x, at, g * k) for c, k in enumerate((np.cos(a), np.sin(a)))]
def air(d, slope, *band, g=1.): return [bed(d, slope, *band) * g * .45, bed(d, slope, *band) * g * .45]      # kept low: on a phone a steady rush just sounds like static
def _cricket(): k = .55; return tone(4300, k) * (np.sin(np.pi * 30 * T(k)) > .1) * bell_env(k, .05, .1)
def _metal_far(): return FX['metal2'][0] * .6
def babble(d, n, g=1., hz=2200):
    o = [np.zeros(N(d)), np.zeros(N(d))]
    for _i in range(n): k = rnd(.12, .34); v = 'aeiou'; f = rnd(105, 260); put(o, lp(voice(curve(k, (0, f), (k, f * rnd(.8, 1.15))), k, v[int(rnd(0, 5))], v[int(rnd(0, 5))], rnd(.9, 1.15), .2) * bell_env(k, .04, .1), hz), rnd(0, d), rnd(.2, 1) * g, rnd(-.9, .9))
    return o
def done(o): return np.stack(o, 1)
D = 12.
@lp_('bg1')              # suburbs: summer morning
def _():
    o = air(D, -4, 150, 1400, g=.30); s = slow(D, 5, .5, 1); o = [x * s for x in o]
    for a in (.4, 1.7, 3.1, 4.9, 6.2, 7.4, 9.0, 10.6): put(o, _chirp(rnd(2500, 4600), int(rnd(2, 7)), rnd() < .5), a, rnd(.10, .3), rnd(-.9, .9))
    m = hum(D, 96, [(1, .3), (2, .3), (3, .22), (4, .14), (6, .08)], .4, 2) * slow(D, 3, .2, 1); put(o, far(m, 700), 0, .10, .6); return done(o)
@lp_('bg2')              # downtown
def _():
    o = air(D, -6, 60, 700, g=.75); o2 = air(D, -3, 500, 2400, g=.10); s = slow(D, 7, .55, 1); o = [(x + y) * s for x, y in zip(o, o2)]
    for a, n, g, p in ((2.1, 'honk1', .10, -.7), (6.8, 'honk2', .10, .6), (10.2, 'honk1', .06, .3)): put(o, far(FX[n][0], 1200), a, g * 1.6, p)
    return done(o)
@lp_('bg3')              # the fair
def _(): o = babble(D, 130, .10, 1800); w = air(D, -3, 300, 2200, g=.12); [put(o, far(FX['scream%d' % (i % 4 + 1)][0], 1500), a, .05, p) for i, (a, p) in enumerate(((2.2, -.7), (5.9, .6), (9.8, .2)))]; return done([a + b for a, b in zip(o, w)])
@lp_('bg4')              # neon city at night
def _(): o = air(D, -6, 60, 600, g=.6); h = hum(D, 120, [(1, .3), (2, .22), (4, .1), (6, .05)], .2, 1) * slow(D, 5, .4, 1); put(o, h, 0, .16, 0); p = [hum(D, f, [(1, .25)], .4, .5) * slow(D, 3, 0, 1) for f in (164.8, 246.9, 329.6, 370.)]; [put(o, x, 0, .10, q) for x, q in zip(p, (-.6, .6, -.2, .3))]; [put(o, _cricket(), a, .05, q) for a, q in ((1.2, -.8), (5.3, .8), (8.8, -.5))]; return done(o)
@lp_('bg5')              # old town
def _(): o = air(D, -4, 150, 1200, g=.32); s = slow(D, 5, .5, 1); o = [x * s for x in o]; put(o, far(FX['hammer'][0], 2600), 3., .10, .7); put(o, far(FX['hammer'][0], 2600), 8.6, .07, .7); [put(o, _chirp(rnd(2300, 3600), 3, False), a, .10, q) for a, q in ((1., -.6), (6.4, .4), (10.4, -.3))]; b = babble(D, 34, .05, 1500); return done([x + y for x, y in zip(o, b)])
@lp_('bg6')              # airport apron
def _(): o = air(D, -4, 90, 1100, g=.55); s = slow(D, 4, .55, 1); o = [x * s for x in o]; put(o, hum(D, 392, [(1, .16), (2, .06), (3.03, .03)], .6, .7) * slow(D, 3, .2, 1), 0, .14, .5); put(o, hum(D, 440, [(1, .1), (2.01, .04)], .5, .5) * slow(D, 4, 0, 1), 0, .12, -.6); return done(o)
@lp_('bg7')              # what is left of the city: wind through the gaps
def _():
    o = []
    for ph in (0, 1): f = curve(D + 1, *[(i, q) for i, q in enumerate([380, 520, 430, 700, 460, 380, 610, 820, 520, 420, 560, 440, 380, 520])]); x = sweep(pink(D + 1) * 2, np.roll(f, N(ph * 1.7)), 5); o.append(loop(x, 1.) * slow(D, 5, .35, 1) * .8 + bed(D, -6, 60, 400) * .5)
    put(o, far(FX['creak'][0], 1500), 4.4, .22, -.6); put(o, far(_metal_far(), 1100), 9.2, .20, .7); return done(o)
@lp_('bg8')              # sunny back lot
def _(): o = air(D, -4, 200, 1600, g=.26); [put(o, _chirp(rnd(2600, 4200), int(rnd(2, 5)), rnd() < .5), a, rnd(.06, .18), rnd(-.8, .8)) for a in (.9, 3.3, 5.9, 8.2, 10.7)]; put(o, far(FX['hammer'][0], 2200), 2., .10, -.7); put(o, far(FX['hammer'][0], 2200), 7., .08, -.7); b = babble(D, 60, .06, 1800); return done([x + y for x, y in zip(o, b)])
@lp_('bg9')              # mega city
def _(): o = air(D, -6, 50, 800, g=.8); s = slow(D, 6, .6, 1); o = [x * s for x in o]; put(o, hum(D, 147, [(1, .2), (2, .16), (3, .07)], .8, .5) * slow(D, 3, .1, 1), 0, .20, -.4); [put(o, far(FX[n][0], 1000), a, g, p) for a, n, g, p in ((1.4, 'honk2', .09, .8), (5.1, 'honk1', .08, -.8), (9.3, 'honk2', .06, -.2))]; b = babble(D, 70, .05, 1300); return done([x + y for x, y in zip(o, b)])
@lp_('bg10')             # the Strip at night
def _(): o = babble(D, 120, .09, 1700); w = air(D, -5, 80, 900, g=.45); [put(o, far(FX['slots'][0], 1900), a, g, p) for a, g, p in ((1.8, .06, -.7), (7.4, .05, .8))]; [put(o, _cricket(), a, .03, q) for a, q in ((3.9, .8), (10.1, -.7))]; return done([a + b for a, b in zip(o, w)])
@lp_('bg11')             # wartime countryside: skylark and faraway guns
def _():
    o = air(D, -4, 150, 1100, g=.34); s = slow(D, 5, .5, 1); o = [x * s for x in o]; a = .5
    while a < 5.: put(o, _chirp(rnd(3200, 4600), int(rnd(3, 8)), rnd() < .5), a, rnd(.05, .13), .5); a += rnd(.45, .8)
    put(o, far(FX['gun'][0], 500), 6.6, .10, -.7); return done(o)
@lp_('bg12')             # cold wind and tinkling ice
def _():
    o = [loop(sweep(pink(D + 1) * 2, curve(D + 1, *[(i, q) for i, q in enumerate(p)]), 4), 1.) * slow(D, 4, .3, 1) * .7 for p in ([620, 800, 700, 980, 760, 640, 900, 1150, 820, 660, 860, 700, 620, 800], [540, 640, 900, 720, 620, 860, 1050, 760, 600, 720, 940, 660, 540, 640])]
    for a in rnd(0, D, 12): put(o, modal(rnd(2400, 5200), .9, [(1, .25, 1), (2.3, .1, .3)]), a, rnd(.02, .07), rnd(-.9, .9))
    return done(o)
@lp_('bg13')             # something is out there
def _(): o = [loop(sweep(pink(D + 1) * 2, curve(D + 1, *[(i, q) for i, q in enumerate(p)]), 6), 1.) * slow(D, 4, .2, 1) * .5 for p in ([300, 420, 360, 520, 380, 300, 460, 580, 400, 320, 440, 340, 300, 420], [260, 340, 460, 380, 300, 420, 540, 400, 300, 360, 480, 320, 260, 340])]; [put(o, hum(D, f, [(1, .3), (2, .08)], .5, .3) * slow(D, 3, .1, 1), 0, .14, q) for f, q in ((110, 0), (130.8, -.6), (155.6, .6))]; [put(o, _cricket() * .8, a, .035, q) for a, q in ((2.5, -.7), (6.1, .7), (9.7, 0))]; return done(o)
@lp_('bg14')             # sweet and airy
def _(): o = air(D, -3, 500, 3000, g=.10); [put(o, hum(D, f, [(1, .2), (2, .04)], .3, .4) * slow(D, 3, .05, 1), 0, .15, q) for f, q in ((261.6, -.5), (329.6, .5), (392., 0), (493.9, .3))]; sc = (1046.5, 1174.7, 1318.5, 1568, 1760, 2093); [put(o, modal(sc[int(rnd(0, 6))], 1.4, [(1, .4, 1), (2.76, .12, .2)]), a, rnd(.02, .06), rnd(-.9, .9)) for a in rnd(0, D, 11)]; return done(o)
@lp_('bg15')             # jungle
def _():
    o = [bed(D, 0, 4200, 7400) * (.10 + .05 * np.sin(2 * np.pi * cyc(D, r) * T(D))) for r in (17, 19)]; w = air(D, -4, 150, 900, g=.25); o = [a + b for a, b in zip(o, w)]
    def call(): k = rnd(.18, .45); f = rnd(900, 2100); return tone(curve(k, (0, f), (k * .4, f * rnd(1.2, 1.7)), (k, f * rnd(.7, 1.1)))) * bell_env(k, .03, k * .5)
    for a in rnd(0, D, 10): x = call(); [put(o, x, a + i * (len(x) / SR + .06), rnd(.07, .16) * .8 ** i, p) for p in [rnd(-.9, .9)] for i in range(int(rnd(1, 5)))]
    for a in rnd(0, D, 7): put(o, _chirp(rnd(2600, 5200), int(rnd(3, 8)), True), a, rnd(.04, .1), rnd(-.9, .9))
    [put(o, sweep((np.sin(2 * np.pi * 34 * T(.5)) > .7) * white(.5) * 3, 900., 5) * bell_env(.5, .06, .2), a, .10, p) for a, p in ((3.4, -.8), (4.1, -.8), (9.2, .7))]; return done(o)
@lp_('bg16')             # festival crowd
def _():
    o = babble(D, 150, .10, 1900); w = air(D, -4, 120, 900, g=.25); o = [a + b for a, b in zip(o, w)]; c = far(FX['cheer'][0], 1500); put(o, c, 5.2, .10, -.6); return done(o)
