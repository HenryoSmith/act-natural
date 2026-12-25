"""The short sounds: what you do, the big moments, menus, and one-off calls from the world."""
from dsp import *
S = {}
def snd(name, level=0., deep=0):
    """level: how loud against the others, in dB, once every sound has been brought to the same loudness"""
    def reg(fn): seed(sum(map(ord, name)) * 31 + 7); x = fn(); S[name] = (phone(x) if deep else x, level); return fn
    return reg

def phone(x):
    """phone speakers cannot play deep bass, so the thump is also given to them an octave or two up, and the very bottom is eased off"""
    low = lp(x, 170, 2); m = np.abs(low).max() + 1e-9; buzz = np.tanh(low / m * 5); up = bp(buzz + .6 * np.abs(buzz), 190, 900, 1) * m; return x - low * .35 + up * .75

# ================= collecting =================
def soft(d, a, r):
    """a rounded swell: no hard edge at the start, no hard stop"""
    t = T(d); return np.where(t < a, .5 - .5 * np.cos(np.pi * np.minimum(1, t / a)), 1) * np.exp(-np.maximum(0, t - a) / r) * np.clip((d - t) / (d * .3), 0, 1)
def swish(d, lo, hi, end, a, r, q=.8):
    """a breath of air going past"""
    return lp(sweep(coloured(d, -3), curve(d, (0, lo), (a * 1.6, hi), (d, end)), q), 3600, 1) * soft(d, a, r)
def _pop(k):
    """picking somebody up: a round, soft bubble carried on a little whoosh. In tune (330 Hz), so a run of them climbs"""
    d = .42; f0 = 330.; f = f0 * (1 - .42 * np.exp(-T(d) / .022)); bub = (tone(f) + .16 * tone(f * 2) + .04 * tone(f * 3)) * soft(d, .013, .062); lift = tone(curve(d, (0, f0 * .8), (.07, f0 * 1.5), (d, f0 * 1.55))) * soft(d, .02, .022) * .22
    air = swish(d, 380 + 40 * k, 1750 + 180 * k, 620, .045, .085); return fades(room(bub * .8 + lift + air * 2.5, .5, .22, 2600), .002, .12)
for k in range(3): snd(f'pop{k + 1}', 0)(lambda k=k: _pop(k))
@snd('steal', 0)
def _():
    """scooping somebody out of a rival's crowd: a bigger whoosh with a rounder, deeper pop in it"""
    d = .6; f0 = 247.; f = f0 * (1 - .45 * np.exp(-T(d) / .03)); bub = (tone(f) + .22 * tone(f * 2) + .06 * tone(f * 3)) * soft(d, .012, .1); fifth = tone(f0 * 1.5, d) * soft(d, .05, .1) * .3
    return fades(room(bub * .8 + fifth + swish(d, 300, 2300, 520, .09, .13) * 2.4, .6, .25, 2600), .003, .15)
def _sip(k):
    """one alien whooshing up into the ship, with a small pop as it goes in"""
    d = .4; f = curve(d, (0, 175), (.13, 330), (d, 332)); up = tone(f) * soft(d, .075, .05) * .5; bub = pad(np.concatenate([np.zeros(N(.115)), (tone(curve(.25, (0, 235), (.03, 330), (.25, 334))) + .14 * tone(curve(.25, (0, 470), (.03, 660), (.25, 668)))) * soft(.25, .009, .05)]), N(d))
    air = swish(d, 330, 2100 + 200 * k, 1300, .12, .06); return fades(room(up + bub * .62 + air * 3.0, .5, .22, 2800), .003, .1)
for k in range(3): snd(f'gulp{k + 1}', 0)(lambda k=k: _sip(k))
@snd('aboard', 3)
def _():
    """everybody is in: one long breath out, and a warm chord opening up underneath"""
    d = 1.9; out = swish(d, 420, 2600, 380, .16, .34) * 2.6 + tone(curve(d, (0, 130), (.2, 98), (d, 92))) * soft(d, .02, .16) * .5
    for i, (q, g) in enumerate(((261.63, .8), (392., .7), (523.25, .7), (659.25, .55), (783.99, .35))): add(out, (tone(q, d) + .14 * tone(q * 2, d) + .05 * tone(q * 3, d)) * soft(d, .045, .42), .05 + i * .055, g * .42)
    return fades(phone(lp(room(out, 1.4, .32, 3000, tail=False)[:N(d)], 5200, 1)), .004, .5)
@snd('stray')
def _():
    d = .26; return fades(tone(curve(d, (0, 520), (.05, 470), (d, 210))) * dec(d, .09, .008) + .25 * tone(curve(d, (0, 1040), (d, 430))) * dec(d, .05, .006), .002, .04)
@snd('grab')
def _():
    d = .3; return fades(drive(voice(curve(d, (0, 300), (.06, 230), (d, 130)), d, 'o', 'u', 1.1, .3, .4) * dec(d, .09, .006), 2) * .7 + bp(white(d), 300, 1400) * dec(d, .03, .002) * .6, .002, .04)
@snd('thunk', 0, 1)
def _():
    d = .32; return fades(modal(172, d, [(1, .07, 1), (2.3, .04, .6), (3.7, .022, .4)]) + lp(white(d), 700) * dec(d, .025) * 1.2, .001, .05)

# ================= smashing =================
def _rubble(d, n, g=1.): return bits(d, n, (260, 1900), (.006, .03), .4, .03, .7) * g
def _glass(d, n, g=1.): return bits(d, n, (2600, 7600), (.012, .06), .5, .03) * g
def _smash(k):
    d = 1.25; sub = tone(curve(d, (0, 118 - k * 9), (.10, 62), (d, 34))) * dec(d, .2, .003); kick = drive(sweep(brown(d) * 3, curve(d, (0, 3200 + 400 * k), (.12, 900), (d, 150)), .8, 'lp') * dec(d, .16, .002), 2.2)
    mid = bp(white(d), 350, 1500) * dec(d, .06, .001) * 1.6; crack = modal(410 + 60 * k, d, [(1, .03, 1), (1.61, .025, .8), (2.7, .02, .6), (4.3, .012, .5)])
    return fades(drive(room(sub * 1.1 + kick * .9 + mid * .7 + crack * .35 + _rubble(d, 58, .26) + _glass(d, 16 + 4 * k, .07), .7, .14, 3200, tail=False)[:N(d)], 1.4), .001, .25)
for k in range(3): snd(f'smash{k + 1}', 2, 1)(lambda k=k: _smash(k))
def _wood(k):
    d = .62; out = np.zeros(N(d))
    for i, a in enumerate(np.sort(rnd(0, .16, 6))): add(out, modal(rnd(300, 1150), .12, [(1, rnd(.012, .035), 1), (2.4, .014, .6), (4.1, .008, .4)]) + bp(white(.12), 900, 5200) * dec(.12, .006, .0005) * 1.3, a, rnd(.5, 1) * (1.2 if i == 0 else .8))
    return fades(out + tone(curve(d, (0, 130), (d, 55))) * dec(d, .07) * .8 + _rubble(d, 18, .22), .001, .1)
for k in range(2): snd(f'wood{k + 1}')(lambda k=k: _wood(k))
def _metal(k):
    d = .95; t = T(d); out = np.zeros(N(d)); fs = np.exp(rnd(np.log(210), np.log(4600), 26))
    for f in fs: out += tone(f * (1 - .03 * np.exp(-t / .05))) * np.exp(-t / rnd(.03, .26)) * rnd(.2, 1) * (500 / f) ** .35
    crunch = bp(white(d), 700, 4200) * (.35 + np.abs(smooth(white(d), 42)) * 9) * dec(d, .11, .002)
    return fades(drive(out * .13 + crunch * .9 + tone(curve(d, (0, 105), (d, 45))) * dec(d, .1) * .9, 1.5) + _glass(d, 15, .11), .001, .2)
for k in range(2): snd(f'metal{k + 1}', 1, 1)(lambda k=k: _metal(k))
def _leaf(k):
    d = .55; g = np.zeros(N(d))
    for a in rnd(0, .3, 46): add(g, bp(white(.03), rnd(1800, 3200), rnd(5000, 9500)) * dec(.03, .008, .002), a, rnd(.3, 1) * np.exp(-a / .16))
    return fades(g * 1.2 + modal(620 + 140 * k, d, [(1, .018, 1), (2.2, .012, .7)]) * .55 + hp(white(d), 2200) * dec(d, .09, .01) * .22, .001, .1)
for k in range(2): snd(f'leaf{k + 1}', -2)(lambda k=k: _leaf(k))
def _soft(k):
    d = .55; f = curve(d, (0, 170 + 40 * k), (.07, 95), (.2, 140), (d, 70)); w = tone(f) * dec(d, .13, .005) * (1 + .5 * np.sin(2 * np.pi * 24 * T(d))); sq = sweep(white(d), curve(d, (0, 700), (.08, 1900), (.2, 600), (d, 400)), 4) * bell_env(d, .03, .3) * 1.4
    out = w + sq * .55
    for a in rnd(.04, .32, 5): add(out, tone(curve(.05, (0, rnd(400, 700)), (.05, rnd(1000, 1700)))) * bell_env(.05, .01, .03), a, .28)
    return fades(out, .002, .12)
for k in range(2): snd(f'soft{k + 1}', 1, 1)(lambda k=k: _soft(k))
def _small(k):
    d = .2; return fades(modal([330, 440, 270][k], d, [(1, .03, 1), (2.6, .018, .6), (5.1, .008, .3)]) + bp(white(d), 600, 4200) * dec(d, .018, .001) * 1.1 + _rubble(d, 7, .3), .001, .05)
for k in range(3): snd(f'small{k + 1}', -3)(lambda k=k: _small(k))
def _stomp(k):
    d = .42; return fades(drive(tone(curve(d, (0, 105 + 9 * k), (.05, 66), (d, 40))) * dec(d, .1, .002) * 1.3 + lp(brown(d), 900) * dec(d, .06) * 2 + bp(white(d), 250, 900) * dec(d, .02) * 1.0, 1.8) + _rubble(d, 8, .13), .001, .1)
for k in range(2): snd(f'stomp{k + 1}', -5, 1)(lambda k=k: _stomp(k))

# ================= big moments =================
@snd('boom', 5, 1)
def _():
    d = 2.6; sub = tone(curve(d, (0, 92), (.15, 52), (d, 27))) * dec(d, .5, .003) * 1.3; fire = drive(sweep(brown(d) * 3.4, curve(d, (0, 6500), (.08, 2300), (.5, 520), (d, 110)), .7, 'lp') * dec(d, .42, .002), 2.4)
    punch = bp(white(d), 400, 2200) * dec(d, .05, .001) * 1.8; return fades(drive(room(sub + fire + punch * .8 + _rubble(d, 90, .22) + _glass(d, 34, .06), 1.6, .3, 2600, tail=False)[:N(d)], 1.5), .001, .6)
def _crowd(d, n, contour, v, shift=(.95, 1.35), spread=.25):
    out = np.zeros(N(d))
    for _i in range(n):
        L = d * rnd(.55, .85); f = rnd(170, 430); out_v = voice(contour(L) * f, L, *v, rnd(*shift), .25, rnd(0, .3)) * bell_env(L, rnd(.06, .16), L * .5); add(out, out_v, rnd(0, spread), rnd(.4, 1))
    return out / np.sqrt(n)
@snd('cheer', -6)
def _():
    d = 2.4; c = _crowd(d, 26, lambda L: curve(L, (0, .8), (L * .3, 1.35), (L, .95)), ('e', 'a')); claps = np.zeros(N(d))
    for a in rnd(.25, 2.0, 130): add(claps, bp(white(.03), 900, rnd(2200, 4200)) * dec(.03, .006, .0005), a, rnd(.2, 1) * np.sin(np.pi * min(1, a / 2.1)) ** .5)
    return fades(room(c + claps * .55 + bp(pink(d), 500, 3500) * bell_env(d, .3, 1.6) * .35, .9, .25, 4500, tail=False)[:N(d)], .02, .5)
@snd('swallow', 4, 1)
def _():
    d = 1.1; suck = sweep(white(d), curve(d, (0, 300), (.16, 3800), (.17, 900), (d, 300)), 2.4) * np.where(T(d) < .17, (T(d) / .17) ** 2, 0) * 2.6; plop = pad(np.concatenate([np.zeros(N(.165)), tone(curve(.4, (0, 210), (.05, 620), (.4, 660))) * dec(.4, .05, .003)]), N(d)); bang = pad(np.concatenate([np.zeros(N(.165)), tone(curve(.8, (0, 135), (.8, 42))) * dec(.8, .15, .002) * 1.2 + bp(white(.8), 500, 3500) * dec(.8, .035, .001)]), N(d))
    return fades(room(suck * .7 + plop * .9 + bang + pad(np.concatenate([np.zeros(N(.2)), _glass(.8, 12, .08)]), N(d)), .6, .18, 4000, tail=False)[:N(d)], .002, .2)
@snd('mega', 5, 1)
def _():
    d = 1.9; up = .78; t = T(d); f = np.where(t < up, 98 * 2 ** (2.0 * (t / up) ** 1.6), 392.); s = sum(saw(f * r, top=5200) for r in (1, 1.006, .994, 1.5)) * .3; s = sweep(s, np.where(t < up, 260 + 4200 * (t / up) ** 2, 5200 * np.exp(-(t - up) / .3) + 500), 1.4, 'lp') * np.where(t < up, .25 + .75 * t / up, np.exp(-(t - up) / .32))
    n = sweep(white(d), np.where(t < up, 500 + 7500 * (t / up) ** 2, 3000), 1.6) * np.where(t < up, (t / up) ** 2, np.exp(-(t - up) / .06)) * 1.2; hit = np.zeros(N(d)); add(hit, tone(curve(1., (0, 125), (.12, 58), (1., 32))) * dec(1., .28, .002) * 1.5 + drive(lp(brown(1.), 1800) * dec(1., .1) * 4, 2) * .7, up)
    for i, q in enumerate((784, 988, 1175, 1568)): add(hit, modal(q, 1., [(1, .3, 1), (2.76, .1, .35), (5.4, .04, .15)]), up + .012 * i, .2)
    return fades(drive(room(s * .8 + n * .35 + hit, 1., .2, 4200, tail=False)[:N(d)], 1.4), .01, .5)
@snd('megaend', 0)
def _():
    d = .95; f = curve(d, (0, 392), (.2, 300), (d, 74)); s = sum(saw(f * r, top=4000) for r in (1, 1.007, .5)) * .35; return fades(sweep(s, curve(d, (0, 2800), (d, 180)), 1.3, 'lp') * bell_env(d, .01, .8) * wob(d, 11, .18), .004, .1)
@snd('whoosh', -2)
def _(): d = .5; return fades(sweep(pink(d) * 2, curve(d, (0, 350), (.2, 3300), (d, 900)), 1.3) * bell_env(d, .17, .3), .005, .06)
@snd('faster', 0)
def _():
    d = .9; return fades(room(sweep(pink(d) * 2, curve(d, (0, 500), (.45, 5200), (d, 6500)), 1.6) * bell_env(d, .35, .5) * .8 + tone(curve(d, (0, 330), (.42, 1320), (d, 1320))) * bell_env(d, .2, .5) * .32 + .16 * tone(curve(d, (0, 660), (.42, 2640), (d, 2640))) * bell_env(d, .25, .4), .5, .2, tail=False)[:N(d)], .005, .15)
# instruments: the game plays its little tunes on these, at whatever pitch it likes
@snd('mallet')
def _(): d = 1.1; return fades(room(modal(523.25, d, [(1, .30, 1), (3.93, .06, .34), (9.4, .02, .14)], .0015) + modal(1046.5, d, [(1, .42, .20), (2.76, .12, .05)]) + bp(white(d), 700, 2600) * dec(d, .005, .0005) * .5, .6, .14, 5000, tail=False)[:N(d)], .0005, .2)
@snd('bell', -1)
def _(): d = 1.6; return fades(room(modal(1046.5, d, [(1, .55, 1), (2.0, .3, .12), (2.76, .22, .34), (5.40, .09, .16), (8.93, .04, .08)], .0008), .9, .2, 6500, tail=False)[:N(d)], .0005, .3)
@snd('horn', 1)
def _():
    d = .75; s = sum(saw(np.full(N(d), 261.63 * r) * (1 - .03 * np.exp(-T(d) / .02)), top=5200) for r in (1, 1.004, .996)) * .35; return fades(room(sweep(s, 500 + 3300 * np.exp(-T(d) / .16) * np.minimum(1, T(d) / .02), .9, 'lp') * bell_env(d, .018, .42), .6, .15, 3800, tail=False)[:N(d)], .002, .1)
@snd('tick', -1)
def _(): d = .14; return fades(modal(1180, d, [(1, .022, 1), (2.7, .010, .5), (.5, .03, .3)]) + bp(white(d), 2500, 6500) * dec(d, .002, .0003) * .7, .0003, .03)
@snd('beep', 0)
def _(): d = .34; return fades(room((square(660., d, 3600) * .5 + tone(660., d) * .7 + tone(1320., d) * .15) * bell_env(d, .006, .22), .4, .12, tail=False)[:N(d)], .002, .05)
@snd('go', 2)
def _():
    d = .95; c = sum((square(q * 1., d, 4200) * .35 + tone(q, d) * .5) * g for q, g in ((523.25, .8), (659.25, .7), (783.99, .8), (1046.5, .9))) * bell_env(d, .006, .75); return fades(room(c * .55 + pad(sweep(white(.5), curve(.5, (0, 600), (.5, 7000)), 1.5) * bell_env(.5, .05, .4), N(d)) * .4, .7, .18, tail=False)[:N(d)], .002, .2)

# ================= warnings and people =================
@snd('danger', -4)
def _():
    d = .5; a = lambda f, L: sweep(saw(f, L, 3000), 1500., 1.0, 'lp') * bell_env(L, .012, L * .55); return fades(mix(d, (a(392., .24), 0, .8), (a(329.6, .26), .2, .8), (tone(curve(.3, (0, 95), (.3, 60))) * dec(.3, .06), 0, .9)), .003, .06)
@snd('spotted', 1)
def _():
    d = .55; h = lambda q: sweep(saw(q, .3, 5200) + saw(q * 1.005, .3, 5200), curve(.3, (0, 4200), (.3, 900)), 1.1, 'lp') * bell_env(.3, .004, .24); return fades(room(mix(d, (h(493.9), 0, .5), (h(740.), .085, .75), (modal(1480, .4, [(1, .1, 1), (2.7, .05, .4)]), .085, .25)), .4, .15, tail=False)[:N(d)], .001, .08)
@snd('phew', -2)
def _(): d = .6; return fades((sweep(white(d) * 2, curve(d, (0, 1700), (.15, 1300), (d, 600)), 2.2) * bell_env(d, .09, .42) * .8 + voice(curve(d, (0, 330), (d, 170)), d, 'o', 'u', 1.25, .5) * bell_env(d, .06, .42) * .55), .005, .1)
def _scream(k):
    d = .85; out = np.zeros(N(d)); L = .7; base = [760, 910, 640, 1020][k]
    for i in range(3 if k % 2 else 2): f = base * rnd(.82, 1.25); add(out, voice(curve(L, (0, f * .75), (.12, f * 1.18), (.4, f), (L, f * .72)), L, 'a' if (i + k) % 2 else 'ae', 'a', rnd(1.05, 1.3), .15, .12, (rnd(6, 8), .03)) * bell_env(L, .04, .4), rnd(0, .12), rnd(.6, 1))
    return fades(room(lp(out, 5200), .5, .18, 3800, tail=False)[:N(d)], .004, .12)
for k in range(4): snd(f'scream{k + 1}', -5)(lambda k=k: _scream(k))
def _wee(k):
    d = .42; f = [620, 760, 540][k]; return fades(voice(curve(d, (0, f * .8), (.12, f * 1.5), (d, f * 1.25)), d, 'u', 'i', 1.45, .06, 0, (9, .02)) * bell_env(d, .03, .2), .004, .05)
for k in range(3): snd(f'wee{k + 1}', -6)(lambda k=k: _wee(k))
@snd('oof', 0)
def _(): d = .34; return fades(voice(curve(d, (0, 330), (.05, 300), (d, 130)), d, 'u', 'o', 1.3, .4, .25) * dec(d, .1, .008), .004, .06)

# ================= ship and intro =================
def _saucer(d, a, b, wobble=9.):
    f = curve(d, *a) * (1 + .055 * np.sin(2 * np.pi * wobble * T(d))); return tone(f) * .55 + .3 * tone(f * 1.503) + .2 * tone(f * 2.01) + sweep(pink(d), f * 1.5, 3) * .8
@snd('shipin', -2)
def _(): d = 1.7; return fades(room(_saucer(d, [(0, 1250), (.9, 520), (d, 190)], 0) * curve(d, (0, .05), (1.0, .9), (1.45, .8), (d, .02), exp=False), .7, .2, tail=False)[:N(d)], .05, .1)
@snd('shipland', 2, 1)
def _(): d = 1.3; return fades(drive(tone(curve(d, (0, 96), (.08, 58), (d, 36))) * dec(d, .17, .002) * 1.3 + lp(brown(d), 1100) * dec(d, .09) * 2.5, 1.6) + hp(white(d), 1800) * (bell_env(d, .14, .95)) * .34 + modal(238, d, [(1, .12, .5), (2.43, .1, .3), (3.9, .07, .2)]), .001, .3)
@snd('tumble', 0)
def _(): d = .62; return fades(tone(curve(d, (0, 480), (.18, 1150), (d, 290))) * bell_env(d, .05, .2) * wob(d, 14, .25) * .7 + sweep(pink(d), curve(d, (0, 700), (.3, 2600), (d, 700)), 1.6) * bell_env(d, .2, .3) * .9, .005, .04)
@snd('splat', 3, 1)
def _(): d = .6; return fades(drive(tone(curve(d, (0, 150), (d, 48))) * dec(d, .08, .001) * 1.3 + bp(white(d), 250, 1900) * dec(d, .035, .001) * 2, 1.7) + sweep(white(d), curve(d, (0, 2400), (.1, 700), (d, 350)), 3.5) * dec(d, .06, .003) * 1.4, .0005, .12)
@snd('boing', -1)
def _(): d = .75; t = T(d); f = 190 * (1 + .55 * np.exp(-t / .22) * np.sin(2 * np.pi * (15 - 6 * t) * t)) * curve(d, (0, 1), (d, 1.5)); return fades((tone(f) + .4 * tone(f * 2.02) + .2 * tone(f * 3.05)) * dec(d, .2, .003), .001, .12)
@snd('warp', 0)
def _():
    d = 3.0; w = sweep(pink(d) * 2, curve(d, (0, 220), (1.1, 2900), (2.0, 3300), (d, 500)), 1.2) * bell_env(d, 1.0, 1.4); s = sum(tone(curve(d, (0, 110 * r), (1.2, 440 * r), (d, 330 * r))) for r in (1, 1.5, 2.01)) * bell_env(d, .8, 1.6) * wob(d, 7, .3) * .2; return fades(w + s, .02, .3)
@snd('beamup', 0)
def _(): d = 2.2; f = curve(d, (0, 180), (d, 1050)); return fades(room((tone(f) * .4 + tone(f * 1.5) * .25 + tone(f * 2) * .15) * wob(d, 13, .4) * bell_env(d, .3, .7) + sweep(white(d), curve(d, (0, 700), (d, 6500)), 2.5) * bell_env(d, .7, .8) * .5 + bits(d, 40, (1800, 5200), (.03, .09), 9) * .07, .8, .2, tail=False)[:N(d)], .02, .3)
# ================= pads, trains, drops =================
@snd('launch', 4, 1)
def _(): d = 1.35; return fades(drive(tone(curve(d, (0, 175), (.06, 82), (d, 40))) * dec(d, .14, .001) * 1.4 + bp(white(d), 180, 1400) * dec(d, .05, .001) * 2, 1.7) + tone(curve(d, (0, 380), (.95, 1650), (d, 1700))) * bell_env(d, .12, .5) * .32 * wob(d, 6, .1) + sweep(pink(d), curve(d, (0, 900), (.5, 3200), (d, 900)), 1.5) * bell_env(d, .1, .9) * .7, .0005, .15)
@snd('land', 1, 1)
def _(): d = .5; return fades(drive(tone(curve(d, (0, 120), (d, 46))) * dec(d, .09, .001) * 1.3 + lp(brown(d), 1500) * dec(d, .07) * 2.5, 1.5) + _rubble(d, 12, .18), .0005, .12)
@snd('trainon', -1)
def _():
    d = 2.2; out = mix(d, (modal(1046.5, .9, [(1, .3, 1), (2.76, .1, .2)]), 0, .5), (modal(784, 1.1, [(1, .4, 1), (2.76, .12, .2)]), .2, .5), (hp(white(.45), 1500) * bell_env(.45, .02, .38), .42, .5)); f = curve(1.6, (0, 90), (1.6, 520)); add(out, (saw(f, top=3000) * .28 + tone(f * 2) * .12) * bell_env(1.6, .5, .5), .6, .8); return fades(out, .001, .2)
@snd('trainoff', -2)
def _(): d = 1.1; return fades(mix(d, (sweep(white(.7), curve(.7, (0, 5200), (.7, 1700)), 2.5) * bell_env(.7, .04, .5), 0, .55), (modal(784, .9, [(1, .3, 1), (2.76, .1, .2)]), .2, .5), (modal(1046.5, .8, [(1, .3, 1), (2.76, .1, .2)]), .38, .45)), .002, .2)
@snd('dropin', -4)
def _(): d = 1.5; return fades(tone(curve(d, (0, 1950), (d, 620))) * bell_env(d, .15, .5) * .5 * wob(d, 5, .08) + sweep(pink(d), curve(d, (0, 2400), (d, 700)), 1.8) * bell_env(d, .5, .5) * .6, .01, .15)
@snd('dropland', 0)
def _(): return _wood(0) * .8 + pad(_small(0), N(.62)) * .7
@snd('groan1', -3)
def _(): d = 1.2; return fades(lp(voice(curve(d, (0, 92), (.5, 118), (d, 74)), d, 'u', 'a', .92, .5, .7, (4, .03)), 2600) * bell_env(d, .25, .6), .01, .1)
@snd('groan2', -3)
def _(): d = 1.4; return fades(lp(voice(curve(d, (0, 78), (.3, 96), (.9, 84), (d, 60)), d, 'o', 'e', .85, .6, .8, (3, .04)), 2400) * bell_env(d, .35, .7), .01, .1)
@snd('bite', 0)
def _(): d = .4; return fades(_wood(1)[:N(d)] * .5 + voice(curve(d, (0, 120), (d, 80)), d, 'a', 'o', .9, .6, .9) * dec(d, .12, .01) * .8, .002, .08)
@snd('squish', -2)
def _(): return _soft(1) * .9
@snd('clang', -2)
def _(): d = .6; return fades(modal(930, d, [(1, .12, 1), (1.47, .10, .8), (2.09, .09, .7), (2.56, .06, .5), (3.9, .04, .5), (5.2, .03, .4)]) + bp(white(d), 2500, 8000) * dec(d, .004, .0004) * 1.2, .0003, .1)

# ================= menus and results =================
@snd('tap', -7)
def _(): d = .1; return fades(tone(curve(d, (0, 620), (.02, 900), (d, 920))) * dec(d, .014, .001) + bp(white(d), 1500, 5000) * dec(d, .002, .0003) * .5, .0003, .02)
@snd('count', -10)
def _(): d = .05; return fades(modal(2100, d, [(1, .008, 1), (1.5, .005, .4)]), .0002, .01)
@snd('coin', -7)
def _(): d = .3; return fades(modal(2350, d, [(1, .05, 1), (1.34, .06, .8), (2.7, .03, .4)]) * .7 + pad(np.concatenate([np.zeros(N(.045)), modal(3130, .25, [(1, .07, 1), (1.34, .05, .5)])]), N(d)), .0002, .06)
@snd('buy', 1)
def _():
    d = 1.2; out = mix(d, (_metal(0)[:N(.12)] * dec(.12, .03, .001), 0, .5), (modal(2093, .9, [(1, .28, 1), (2.76, .1, .4), (5.4, .04, .2)]), .07, .55), (modal(2637, .9, [(1, .3, 1), (2.76, .1, .4)]), .075, .45)); [add(out, S['coin'][0], a, .5) for a in (.2, .27, .33, .42, .5)]; return fades(room(out, .5, .12, tail=False)[:N(d)], .0005, .2)
@snd('star', 2)
def _():
    d = 1.3; return fades(room(modal(1046.5, d, [(1, .4, 1), (2.76, .16, .35), (5.4, .06, .15)]) + pad(sweep(white(.3), curve(.3, (0, 1500), (.3, 8000)), 2) * bell_env(.3, .12, .16), N(d)) * .45 + bits(d, 22, (2600, 7000), (.03, .1), .7) * .12, .8, .2, 7000, tail=False)[:N(d)], .001, .3)
@snd('confetti', -2)
def _():
    d = 1.2; out = mix(d, (bp(white(.1), 400, 5000) * dec(.1, .012, .0005) * 2 + tone(curve(.1, (0, 260), (.1, 90))) * dec(.1, .03), 0, 1)); g = np.zeros(N(d))
    for a in rnd(.05, 1.0, 120): add(g, bp(white(.012), 3000, 9000) * dec(.012, .003, .0005), a, rnd(.1, .6) * (1 - a) ** 1.3)
    return fades(out * .55 + g * 2.6, .0005, .2)
@snd('win', 5)
def _():
    d = 3.4; out = np.zeros(N(d)); br = lambda q, L: sweep(sum(saw(q * r, L, 6000) for r in (1, 1.005, .995)) * .35, 700 + 3800 * np.exp(-T(L) / .25), .9, 'lp') * bell_env(L, .015, min(.45, L * .6))
    for qs, a, L in (((392, 523.25, 659.25), 0, .2), ((392, 523.25, 659.25), .2, .2), ((440, 587.33, 739.99), .4, .22), ((493.88, 659.25, 783.99), .62, .22), ((523.25, 659.25, 783.99, 1046.5), .86, 1.9)):
        for q in qs: add(out, br(q, L + .1), a, .34)
        add(out, tone(curve(.4, (0, 120), (.4, 62))) * dec(.4, .1, .002), a, .8)
    for i, q in enumerate((1046.5, 1318.5, 1568, 2093, 2637)): add(out, modal(q, 1.4, [(1, .4, 1), (2.76, .12, .3)]), .9 + i * .07, .2)
    add(out, bp(white(1.8), 4500, 12000) * dec(1.8, .5, .002), .86, .35); return fades(room(out, 1.1, .2, 5000, tail=False)[:N(d)], .002, .6)
@snd('lose', 1)
def _():
    d = 2.9; out = np.zeros(N(d))
    for i, (q, L) in enumerate(((311.13, .42), (293.66, .42), (277.18, .42), (261.63, 1.5))):
        f = np.full(N(L), q) * (1 + (.035 if i == 3 else .008) * np.sin(2 * np.pi * 5.2 * T(L)) * np.minimum(1, T(L) / .3)) * (curve(L, (0, 1), (L * .5, 1), (L, .9)) if i == 3 else 1); s = sum(saw(f * r, top=3600) for r in (1, 1.004)) * .5
        add(out, sweep(s, (500 + 900 * np.abs(np.sin(np.pi * np.minimum(1, T(L) / (L * .7)))) ), 2.2, 'lp') * bell_env(L, .03, L * .4), i * .46, .8)
    return fades(room(out, .7, .15, 3000, tail=False)[:N(d)], .004, .4)

# ================= calls from the world =================
@snd('roar', 2)          # dragons
def _():
    d = 1.9; f = curve(d, (0, 95), (.3, 150), (.9, 120), (d, 62)); v = voice(f, d, 'a', 'o', .62, 1.1, .9, (3, .05)); n = sweep(brown(d) * 3, curve(d, (0, 300), (.35, 1500), (d, 300)), 1.4) * (1 + .7 * np.sin(2 * np.pi * np.cumsum(curve(d, (0, 26), (d, 19))) / SR)); return fades(room(drive((v * .9 + n * .9) * bell_env(d, .22, 1.2), 1.8), 1.0, .25, 2600, tail=False)[:N(d)], .01, .3)
@snd('rexroar', 3)
def _():
    d = 2.4; f = curve(d, (0, 120), (.35, 210), (1.1, 175), (d, 55)); v = voice(f, d, 'ae', 'o', .55, 1.3, 1., (7, .05)) + .6 * voice(f * .502, d, 'a', 'u', .5, .8, .8); n = sweep(brown(d) * 4, curve(d, (0, 250), (.4, 1900), (1.2, 1200), (d, 200)), 1.1) * (1 + .85 * np.sin(2 * np.pi * np.cumsum(curve(d, (0, 34), (d, 17))) / SR)); return fades(room(drive((v + n) * bell_env(d, .18, 1.4), 2.4), 1.3, .3, 2400, tail=False)[:N(d)], .01, .4)
@snd('brachio', 0)
def _():
    d = 2.6; return fades(room((voice(curve(d, (0, 130), (.6, 215), (1.5, 190), (d, 120)), d, 'u', 'o', .7, .15, .1, (4, .02)) + .4 * voice(curve(d, (0, 196), (.6, 322), (1.5, 285), (d, 180)), d, 'u', 'u', .7, .1)) * bell_env(d, .5, 1.3), 1.6, .4, 2200, tail=False)[:N(d)], .02, .5)
def _screech(k):
    d = .8; f = curve(d, (0, 900), (.1, 1750 + 250 * k), (.35, 1500), (d, 950)); return fades(room((drive(voice(f, d, 'ae', 'i', 1.5, .35, .6, (18, .05)), 1.6) * .8 + sweep(white(d), f * 2, 5) * .6) * bell_env(d, .05, .5), .9, .3, 5000, tail=False)[:N(d)], .004, .15)
for k in range(2): snd(f'screech{k + 1}', -2)(lambda k=k: _screech(k))
def _cackle(k):
    d = 1.7; out = np.zeros(N(d)); a = 0.; f = 620 + 90 * k
    for i in range(8 + k): L = .15 + .02 * (i == 0); add(out, voice(curve(L, (0, f * 1.12), (L, f * .84)), L, 'ae' if i % 2 else 'e', 'a', 1.35, .25, .35, (12, .02)) * bell_env(L, .012, .09), a, 1 - i * .06); a += .135 + .008 * i; f *= .955 if i else 1.12
    return fades(room(out, 1.1, .3, 4200, tail=False)[:N(d)], .004, .3)
for k in range(2): snd(f'cackle{k + 1}', -2)(lambda k=k: _cackle(k))
@snd('burner', -3)       # hot air balloon
def _(): d = 1.8; return fades((sweep(brown(d) * 3, curve(d, (0, 700), (.15, 1500), (d, 800)), .8) + bp(white(d), 1200, 5200) * .45) * bell_env(d, .06, .55) * drift(d, 18, .12), .01, .2)
def _honk(fs, L): return sweep(sum(saw(f, L, 3800) for f in fs) / len(fs), 1900., 1.1, 'lp') * bell_env(L, .015, .05)
@snd('honk1', -4)
def _(): d = .75; return fades(room(mix(d, (_honk((415, 523), .16), 0, 1), (_honk((415, 523), .3), .24, 1)), .9, .35, 2600, tail=False)[:N(d)], .002, .1)
@snd('honk2', -5)
def _(): d = 1.; return fades(room(_honk((330, 392), .5), .9, .4, 2200), .002, .1)[:N(d)]
@snd('siren', -5)
def _(): d = 4.2; f = 620 + 260 * np.sin(2 * np.pi * .48 * T(d) - 1.3); return fades(room(lp(saw(f, top=3200), 1500) * bell_env(d, 1.2, 1.7), 1.6, .6, 1800, tail=False)[:N(d)], .1, .8)
@snd('church', 0)
def _():
    d = 4.6; out = np.zeros(N(d)); [add(out, modal(q, 3.6, [(.5, 1.6, .55), (1, 1.1, 1), (1.19, .9, .6), (1.5, .7, .45), (2, .6, .7), (2.52, .35, .3), (3.01, .25, .25), (4.1, .15, .18)], .002), a, g) for q, a, g in ((330, 0, 1), (277.2, 1.05, .9))]; return fades(room(out, 2., .3, 3200, tail=False)[:N(d)], .001, 1.)
@snd('chime', -1)        # clock tower: four notes of its own
def _():
    d = 4.2; out = np.zeros(N(d)); [add(out, modal(q, 2.6, [(1, 1., 1), (2, .5, .4), (2.4, .4, .35), (3.0, .3, .2), (4.2, .15, .15)], .002), i * .52, 1) for i, q in enumerate((587.3, 440., 493.9, 392.))]; return fades(room(out, 1.8, .3, 3600, tail=False)[:N(d)], .001, .9)
@snd('owl', -3)
def _(): d = 1.9; h = lambda L, f: (tone(curve(L, (0, f * .94), (L * .3, f), (L, f * .9))) + .12 * tone(f * 2., L) + bp(white(L), 300, 700) * .25) * bell_env(L, .05, L * .5); return fades(room(mix(d, (h(.2, 392), 0, .8), (h(.16, 392), .34, .6), (h(.62, 370), .62, 1)), 1.4, .4, 2000, tail=False)[:N(d)], .01, .4)
@snd('howl', -2)
def _(): d = 3.4; f = curve(d, (0, 260), (.5, 520), (1.8, 495), (2.5, 430), (d, 300)); return fades(room((voice(f, d, 'u', 'o', 1.05, .12, 0, (4.6, .012)) * .6 + tone(f) * .5) * bell_env(d, .45, 1.6), 2., .5, 2400, tail=False)[:N(d)], .03, .8)
@snd('caw', -4)
def _(): d = 1.1; c = lambda L: drive(voice(curve(L, (0, 480), (.06, 610), (L, 430)), L, 'ae', 'a', 1.25, .6, .9, (30, .03)), 2) * bell_env(L, .02, .14); return fades(room(mix(d, (c(.28), 0, 1), (c(.32), .42, .85)), .9, .3, 3800, tail=False)[:N(d)], .004, .2)
@snd('gun', 0, 1)           # far-off guns
def _(): d = 3.; out = np.zeros(N(d)); [add(out, lp(drive(tone(curve(1.6, (0, 88), (1.6, 34))) * dec(1.6, .3, .004) + lp(brown(1.6), 420) * dec(1.6, .28, .006) * 3, 1.8), 620), a, g) for a, g in ((0, 1), (.62, .7), (.95, .85))]; return fades(room(out, 1.8, .4, 700, tail=False)[:N(d)], .003, .8)
@snd('ghost', -3)
def _(): d = 2.8; f = curve(d, (0, 420), (.8, 760), (1.6, 640), (d, 350)) * (1 + .03 * np.sin(2 * np.pi * 5.3 * T(d))); return fades(room((tone(f) + .3 * tone(f * 1.5) + sweep(white(d), f, 9) * 1.4) * bell_env(d, .7, 1.4), 1.9, .5, 3200, tail=False)[:N(d)], .03, .7)
@snd('creak', -3)
def _():
    d = 1.5; f = curve(d, (0, 26), (.5, 44), (.9, 30), (d, 58)); p = np.cumsum(f) / SR; imp = np.diff(np.floor(p), prepend=0) * rnd(.6, 1, N(d)); return fades(room(sweep(imp * 6, 900., 9) + sweep(imp * 5, 1650., 11) * .6 + sweep(imp * 4, 420., 7) * .8, .8, .3, tail=False)[:N(d)] * bell_env(d, .15, .4), .01, .2)
@snd('foghorn', 0)
def _(): d = 3.2; return fades(room(lp(saw(curve(d, (0, 104), (.15, 116), (2.2, 116), (d, 96)), top=1800) + .5 * saw(174., d, 1500), 900) * bell_env(d, .25, 1.0), 2., .4, 1200, tail=False)[:N(d)], .03, .7)
@snd('slots', -4)        # a slot machine paying out
def _():
    d = 2.; out = np.zeros(N(d)); sc = [784, 988, 1175, 1568, 1976]; [add(out, square(sc[(i * 3) % 5] * (2 if i % 7 == 0 else 1), .07, 5000) * dec(.07, .03, .001), i * .08, .35) for i in range(16)]; [add(out, S['coin'][0], a, .4) for a in rnd(.3, 1.7, 16)]; return fades(room(out, .6, .2, tail=False)[:N(d)], .002, .4)
@snd('pa', -3)           # the airport bing-bong, then someone nobody can understand
def _():
    d = 5.; out = np.zeros(N(d)); [add(out, modal(q, 1.5, [(1, .5, 1), (2, .25, .25), (3, .12, .1)], .004), i * .42, .6) for i, q in enumerate((784, 659.3, 523.25))]; a = 1.75
    while a < 4.3: L = rnd(.09, .2); v = list('aeiou'); add(out, bp(voice(curve(L, (0, rnd(190, 240)), (L, rnd(165, 215))), L, v[int(rnd(0, 5))], v[int(rnd(0, 5))], 1.12, .15), 420, 2900) * bell_env(L, .02, .05), a, rnd(.8, 1.2)); a += L * rnd(.85, 1.2) + (.16 if rnd() < .16 else 0)
    return fades(room(out, 1.5, .4, 2800, tail=False)[:N(d)], .002, .6)
@snd('touchdown', 2, 1)
def _(): d = 1.1; sk = lambda f: sweep(white(.2), curve(.2, (0, f), (.2, f * .7)), 6) * dec(.2, .05, .006) * 3; return fades(mix(d, (sk(2300), 0, .7), (sk(1900), .09, .7), (sweep(brown(d) * 3, curve(d, (0, 900), (d, 220)), .8, 'lp') * bell_env(d, .05, .9), .05, .8)), .002, .3)
@snd('hammer', -6)
def _(): d = 1.7; out = np.zeros(N(d)); [add(out, modal(1250, .5, [(1, .09, 1), (1.5, .07, .7), (2.7, .05, .5), (4.4, .03, .4)]), a, g) for a, g in ((0, 1), (.42, .8), (.62, .45), (1.05, .9))]; return fades(room(out, 1., .35, 3600, tail=False)[:N(d)], .0005, .4)
@snd('firework', 0, 1)
def _():
    d = 2.6; out = np.zeros(N(d)); add(out, lp(drive(tone(curve(1.2, (0, 110), (1.2, 42))) * dec(1.2, .2, .002) + lp(brown(1.2), 1500) * dec(1.2, .16, .002) * 3, 1.7), 1800), 0, 1); g = np.zeros(N(d))
    for a in .18 + rnd(n=150) ** 1.4 * 1.5: add(g, bp(white(.02), 2200, 8500) * dec(.02, .004, .0004), a, rnd(.2, 1) * np.exp(-(a - .18) / .6))
    return fades(room(out + g * .8, 1.6, .4, 3000, tail=False)[:N(d)], .001, .7)
@snd('horse', -4)
def _(): d = 1.5; f = curve(d, (0, 700), (.15, 1050), (.8, 780), (d, 420)); return fades(room(voice(f, d, 'e', 'a', 1.1, .35, .3, (13, .1)) * bell_env(d, .06, .7), .7, .25, tail=False)[:N(d)], .005, .2)
@snd('steam', -4)
def _(): d = 1.8; return fades(sweep(white(d), curve(d, (0, 2600), (.2, 4200), (d, 2200)), .9) * bell_env(d, .12, 1.3) + lp(brown(d), 300) * bell_env(d, .3, 1.2) * 1.2, .02, .3)
@snd('drums', -3, 1)        # far jungle drums
def _():
    d = 3.; out = np.zeros(N(d)); [add(out, tone(curve(.45, (0, q * 1.35), (.05, q), (.45, q * .9))) * dec(.45, .11, .002) + lp(white(.45), 900) * dec(.45, .012) * .7, a, g) for a, q, g in ((0, 98, 1), (.3, 147, .6), (.45, 147, .5), (.75, 98, 1), (1.05, 131, .7), (1.35, 98, 1), (1.65, 147, .6), (1.8, 131, .6), (1.95, 147, .7), (2.1, 98, 1))]; return fades(room(out, 1.2, .35, 1300, tail=False)[:N(d)], .001, .6)
@snd('jingle', -3)
def _(): d = 1.; out = np.zeros(N(d)); [add(out, modal(rnd(3600, 7400), .3, [(1, rnd(.03, .08), 1), (1.6, .03, .5)]), a + rnd(0, .02), rnd(.3, 1)) for a in np.repeat((0, .19, .38, .57), 6)]; return fades(out, .001, .2)
