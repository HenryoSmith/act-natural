"""Sounds with body: real mallets, drums and brass (MuseScore_General, MIT / CC0) and the mega voice. They take the place of anything of the same name in effects.py.
python3 sound/warm.py name name : makes just those (from here, effects.py or loops.py) and puts them into the game"""
import os, re, sys, json, base64, subprocess, tempfile, numpy as np, mido
from dsp import *
SF = '/usr/share/sounds/sf3/MuseScore_General.sf3'; W = {}
def warm(name, level=0., deep=0):
    def reg(fn): W[name] = (fn, level, deep); return fn
    return reg
def inst(notes, prog, d, drums=False):
    """notes: (when, how long, pitch, loudness 0-1), in seconds, on a real instrument"""
    ev = sorted([(t, 1, p, int(v * 127)) for t, l, p, v in notes] + [(t + l, 0, p, 0) for t, l, p, v in notes], key=lambda e: (e[0], e[1])); mid = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); mid.tracks.append(tr); ch = 9 if drums else 0; tr.append(mido.Message('program_change', channel=ch, program=prog)); now = 0
    for t, on, p, k in ev: tick = round(t * 1920); tr.append(mido.Message('note_on' if on else 'note_off', channel=ch, note=p, velocity=k, time=max(0, tick - now))); now = max(now, tick)
    with tempfile.TemporaryDirectory() as q:
        mid.save(q + '/a.mid'); subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '.6', '-r', str(SR), '-O', 'float', '-T', 'raw', '-F', q + '/a.raw', SF, q + '/a.mid'], check=True, capture_output=True); x = np.fromfile(q + '/a.raw', np.float32).reshape(-1, 2).mean(1).astype(float)
    i = max(0, int(np.argmax(np.abs(x) > np.abs(x).max() * .004)) - N(.002)) if notes and min(n[0] for n in notes) == 0 else 0; return pad(x[i:], N(d))
def even(x): return x / (np.abs(x).max() + 1e-9)
def body(f, d, tau, a=.004): return tone(f, d) * dec(d, tau, a)

# ---------------- little rewards: wood and metal with some body under them and a bit of sparkle on top. Everything that means 'well done' is in G major, the key of the music, with its third in it
def spark(p, d, l=.5, v=.6): return even(inst([(0, l, p, v)], 9, d))      # a glockenspiel, only ever used quietly on top
@warm('mallet', 1)          # plays every tune of the small wins. 392 Hz
def _(): d = .9; return fades(room(lp(even(inst([(0, .6, 67, .85)], 12, d)) + .20 * body(196, d, .13) + .20 * spark(79, d) + .05 * spark(91, d), 7500, 1), .55, .16, 5000, tail=False)[:N(d)], .001, .15)
@warm('bell', -2)            # the bigger tunes: a vibraphone with a glockenspiel over it. Sounds an octave under what is written, with the written note on top. 523 Hz
def _(): d = 1.7; return fades(room(lp(even(inst([(0, 1.3, 72, .75)], 11, d)) + .16 * body(261.6, d, .25) + .18 * spark(84, d, 1.2) + .03 * spark(96, d, 1.2), 8500, 1), .9, .2, 5500, tail=False)[:N(d)], .001, .4)
@warm('tock', 1)            # the last ten seconds: a wooden clock
def _(): d = .22; return fades(lp(even(inst([(0, .2, 64, .9)], 115, d)) + modal(494, d, [(1, .04, .8), (2.7, .015, .35), (5.2, .006, .15)]), 6500, 1), .0006, .05)
@warm('count', -9)          # numbers running up
def _(): d = .11; return fades(lp(modal(587, d, [(1, .024, 1), (2.0, .014, .45), (4.0, .012, .5)]) + bp(white(d), 700, 5000) * dec(d, .0025, .0003) * .6, 6000, 1), .0006, .03)
@warm('coin', -6)           # money: small wooden chips with a bright ring
def _(): d = .26; return fades(lp(modal(784, d, [(1, .055, 1), (1.5, .04, .55), (2.52, .03, .4), (4.0, .018, .22)]) + .4 * body(392, d, .04) + bp(white(d), 900, 4500) * dec(d, .003, .0003) * .6, 7000, 1), .0006, .06)
@warm('buy', 0)             # the till: a drawer and a rising G major
def _(): d = 1.2; x = even(inst([(0, .1, 67, .8), (.075, .1, 71, .8), (.15, .9, 74, .85), (.15, .9, 79, .8)], 11, d)) * .8 + .12 * even(inst([(.15, .8, 86, .7), (.15, .8, 91, .6)], 9, d)) + even(inst([(0, .3, 45, .8)], 0, d, True)) * .4 + pad(bp(white(.12), 500, 3000) * dec(.12, .02, .002) * .5, N(d)); return fades(room(lp(x, 8000, 1), .6, .16, 5000, tail=False)[:N(d)], .001, .25)
@warm('star', 1)            # a star landing. Played three times, each one higher up the chord
def _(): d = 1.2; x = even(inst([(0, .9, 67, .85), (0, .9, 71, .75), (0, .9, 74, .7)], 11, d)) + even(inst([(0, .5, 55, .9)], 12, d)) * .6 + .22 * even(inst([(0, .9, 91, .8), (0, .9, 95, .6)], 9, d)) + tone(curve(d, (0, 190), (.07, 98), (d, 82))) * dec(d, .05, .002) * .55; return fades(room(lp(x, 8500, 1), .8, .22, 5500, tail=False)[:N(d)], .001, .3)
@warm('dropin', -4)         # a crate coming down
def _(): d = 1.5; return fades(tone(curve(d, (0, 880), (d, 294))) * bell_env(d, .15, .5) * .5 * wob(d, 5, .06) + tone(curve(d, (0, 440), (d, 147))) * bell_env(d, .15, .5) * .4 + sweep(brown(d), curve(d, (0, 900), (d, 350)), 1.2) * bell_env(d, .5, .5) * .8, .01, .2)

# ---------------- the other players appear
@warm('reveal', 4, 1)
def _():
    d = 1.9; up = sweep(brown(.3), curve(.3, (0, 200), (.3, 900)), .9, 'lp') * (T(.3) / .3) ** 2 * 1.6; hit = .28
    low = even(inst([(0, .13, 47, .85), (hit - .02, 1.1, 52, .95), (hit - .02, 1.1, 40, .9)], 57, d)); horns = even(inst([(hit - .02, 1.1, 59, .85), (hit - .02, 1.1, 64, .85), (hit - .02, 1.1, 67, .75)], 60, d)); timp = even(inst([(0, .2, 47, .7), (hit - .02, 1., 40, 1.)], 47, d))
    return fades(room(lp(pad(up, N(d)) * .5 + low * .85 + horns * .8 + timp * .8, 5200, 1) * curve(d, (0, 1), (1., .8), (d, .2), exp=False), 1., .22, 3800, tail=False)[:N(d)], .004, .5)

# ---------------- mega: growing, the grunts, and buildings coming down
def throat(f, d, v1, v2, shift=.74, rough=.6, breath=.25, top=4800):
    """a big creature's voice: vowels through a wide chest"""
    x = voice(f, d, v1, v2, shift, breath, rough, (6, .02)); return lp(even(x) + .4 * even(bp(x, 90, 330)) + .3 * even(bp(x, 900, 3200)), top, 1)
@warm('mega', 5, 1)
def _():
    d = 1.75; t = T(d); steps = curve(d, (0, 62), (.10, 98), (.16, 84), (.30, 131), (.36, 112), (.52, 175), (.58, 150), (.80, 233), (1.0, 247), (d, 196)); pump = .45 + .55 * np.clip(np.interp(t, [0, .10, .17, .30, .37, .52, .59, .80, 1.0, 1.25], [.2, 1, .35, 1, .4, 1, .5, 1.1, .8, 0]), 0, 2)
    stretch = sweep(saw(steps, top=5500), curve(d, (0, 420), (.8, 2900), (1.2, 900), (d, 400)), 2.2, 'lp') * pump * np.clip((1.25 - t) / .3, 0, 1)
    roar = pad(throat(curve(1.05, (0, 82), (.35, 150), (.7, 138), (1.05, 88)), 1.05, 'u', 'a', .7, .75, .3) * bell_env(1.05, .3, .45), N(1.05)); boom = tone(curve(.8, (0, 150), (.08, 74), (.8, 38))) * dec(.8, .2, .002) * 1.5 + lp(brown(.8), 700) * dec(.8, .12) * 1.6
    brass = even(inst([(0, .6, 43, 1.), (0, .6, 50, .95), (0, .6, 55, .9), (0, .6, 59, .9), (0, .6, 62, .85)], 57, .9)); return fades(room(mix(d, (even(stretch), 0, .75), (even(roar), .5, 1.), (even(boom), .86, 1.1), (brass, .86, .75)), .9, .18, 4000, tail=False)[:N(d)], .006, .35)
for k, (pts, v1, v2, d, sh) in enumerate([(((0, 104), (.06, 142), (.34, 82)), 'u', 'a', .34, .74), (((0, 128), (.05, 150), (.27, 98)), 'a', 'o', .27, .78), (((0, 92), (.10, 126), (.42, 74)), 'e', 'a', .42, .70), (((0, 118), (.05, 132), (.30, 70)), 'o', 'u', .30, .72)]):
    @warm(f'grunt{k + 1}', 3, 1)
    def _(pts=pts, v1=v1, v2=v2, d=d, sh=sh): x = throat(curve(d, *pts), d, v1, v2, sh, .7, .35, 4600) * bell_env(d, .035, d * .55); return fades(room(x, .35, .12, 3500), .004, .08)
for k in range(4):
    @warm(f'fall{k + 1}', 3, 1)
    def _(k=k):
        d = 1.7; crack = drive(tone(curve(d, (0, 165 - k * 12), (.07, 70), (d, 36))) * dec(d, .15, .001) * 1.5 + bp(white(d), 160, 2600) * dec(d, .05, .001) * 2.6, 1.6); out = crack * .95
        n = 11 + k
        for i in range(n):      # floors and big lumps landing, one after another
            at = .09 + (i / n) ** 1.3 * 1.05 + rnd(0, .06); L = rnd(.12, .26); f = np.exp(rnd(np.log(150), np.log(760))); g = (1 - at / 1.7) * rnd(.5, 1)
            add(out, modal(f, L, [(1, L * .22, 1), (1.62, L * .13, .6), (2.4, L * .08, .35)]) * .5 + bp(white(L), 260, 3800) * dec(L, L * .11, .001) * 2.6, at, g)
        dust = lp(brown(d), 520) * bell_env(d, .22, 1.1) * .8 + bp(pink(d), 400, 3200) * bell_env(d, .3, 1.1) * .4 * wob(d, 9 + k, .3); return fades(room(lp(out + dust, 6500, 1), .5, .12, 3600, tail=False)[:N(d)], .0008, .5)

# ---------------- unlocking a hat
@warm('hatroll', 1, 1)      # the drum roll while the box shakes
def _():
    d = 2.3; k = np.arange(0, 2.05, .062); roll = even(inst([(t + rnd(0, .006), .1, 38, .28 + .6 * (t / 2.05) ** 1.6) for t in k], 48, d, True)); timp = even(inst([(t, .12, 43, .25 + .6 * (t / 2.05) ** 1.5) for t in np.arange(0, 2.05, .083)], 47, d)); st = even(inst([(0, 2.1, p, .8) for p in (43, 50, 55, 59, 62)], 44, d)) * np.clip(T(d) / 2.05, 0, 1) ** 1.4
    env = np.clip((2.12 - T(d)) / .06, 0, 1); return fades(room(lp(roll * .5 + timp * .75 + st * .85, 5500, 1) * env, .7, .16, 3600, tail=False)[:N(d)], .02, .1)
def crowd(d, front, voices, shape):
    """people clapping: a real audience (the applause in the instrument library), a few hands close by, and some cheering over it"""
    x = np.zeros(N(d))
    for k, (pitch, late) in enumerate(((60, .42), (55, .62), (65, .9), (58, 1.3))[:3 + (d > 5)]): x += even(inst([(0, d + 2, pitch, .9)], 126, d + 2.5)[N(late):N(late + d)]) * (.9 ** k)
    x = lp(hp(x, 170, 1), 5200, 1) * .5
    for i in range(front):      # each has a pace of their own and gets tired at a different moment
        at, gap, stop, tone_, g = rnd(0, .28), rnd(.17, .27), rnd(.55, 1.) * d, rnd(1000, 1900), rnd(.25, .8)
        while at < stop: add(x, bp(white(.05), tone_ * .6, tone_ * 1.7) * dec(.05, rnd(.006, .011), .0006) * 1.5 + modal(tone_ * .45, .05, [(1, .008, .4)]), at, g * rnd(.75, 1)); at += gap * rnd(.93, 1.07)
    for i in range(voices):     # woo! and yeah!
        L = rnd(.5, .95); f = rnd(190, 400); up = curve(L, (0, .85), (L * .3, rnd(1.25, 1.5)), (L, rnd(.9, 1.1))) * f; v = ('u', 'u') if rnd() < .5 else ('e', 'a'); add(x, even(voice(up, L, *v, rnd(1., 1.2), .25, rnd(0, .2))) * bell_env(L, rnd(.05, .1), L * .5), rnd(.05, d * .55), rnd(.10, .24))
    return x * curve(d, *shape, exp=False)
@warm('applause', 4)        # the end-of-game prizes, and most hats
def _(): d = 3.4; return fades(room(crowd(d, 9, 9, ((0, .35), (.12, .8), (.4, 1), (1.6, .9), (d, .12))), .9, .2, 4500, tail=False)[:N(d)], .004, .9)
@warm('ovation', 5)         # the Crown: a stadium getting to its feet
def _():
    d = 7.; x = crowd(d, 16, 26, ((0, .4), (.15, .9), (.6, 1), (2.6, .82), (3.4, 1.), (5., .85), (d, .1))) + even(inst([(0, 1.6, 43, 1.), (3.1, .1, 43, .7), (3.2, .1, 43, .8), (3.3, 1.5, 43, 1.)], 47, d)) * .55; return fades(room(x, 1.4, .26, 4500, tail=False)[:N(d)], .004, 2.)

# ---------------- the in-game wins: bubbles climbing into a soft G major chord. He chose these
hz = lambda p: 440 * 2 ** ((p - 69) / 12)
def bubble(f, d=.2, up=1.5): return tone(curve(d, (0, f), (d * .55, f * up), (d, f * up))) * dec(d, d * .28, .006) + .5 * tone(curve(d, (0, f / 2), (d * .55, f * up / 2), (d, f * up / 2))) * dec(d, d * .3, .006)
def bubbles(d, step, ps, chord, at, l, g, wet, thump=0):
    x = np.zeros(N(d)); [add(x, bubble(hz(p) / 1.5), i * step, .75 + .25 * i / len(ps)) for i, p in enumerate(ps)]; x += g * even(inst([(at, l, q, .55 + .1 * (g > .4) + .15 * (g > .7)) for q in chord], 11, d))
    if thump: add(x, tone(curve(.8, (0, 130), (.07, 62), (.8, 44))) * dec(.8, .16, .002), at)
    return fades(room(x, 1.1, wet, 3600, tail=False)[:N(d)], .002, .12)
@warm('well1', 0)           # a small win
def _(): return bubbles(.75, .075, (67, 71, 74), (67, 71), .15, .45, .35, .14)
@warm('well2', 0)           # a big one
def _(): return bubbles(1.15, .065, (62, 67, 71, 74, 79), (67, 71, 74), .26, .7, .5, .16)
@warm('well3', 0)           # a town hall
def _(): return bubbles(1.9, .052, (57, 62, 66, 69, 62, 67, 71, 74, 79, 83), (55, 62, 67, 71, 74), .47, 1.2, .75, .2, 1)

if __name__ == '__main__':
    os.environ['WARM_ONLY'] = '1'; from build import loud, limit, pack
    from effects import phone; p = os.path.dirname(os.path.abspath(__file__)) + '/../app/src/main/assets/game/js/sounds.js'; t = open(p).read()
    old = [k for k in sys.argv[1:] if k not in W]
    if old:      # one of the others: from effects.py or loops.py
        from loops import L
        from effects import S
        from build import EDGE
        for k in old:
            loop = k in L; x, level = (L if loop else S)[k]; x = limit(x * db((-21 if loop else -19) + level - loud(x, (1.5 if len(x) / SR > 2.5 else 1.) if loop else .12))); n = N(EDGE); b = pack(np.concatenate([x[-n:], x, x[:n]]) if loop else x, 30 if loop else 44); row = f'{k}: ' + json.dumps([round(len(x) / SR, 5 if loop else 3), int(loop), base64.b64encode(b).decode()], separators=(',', ':')); t = re.sub(rf'^{k}: \[[^\n]*?\](,?)$', lambda q: row + q[1], t, flags=re.M); print(k, 'done')
    for k in [k for k in sys.argv[1:] if k in W] if sys.argv[1:] else W:
        fn, level, deep = W[k]; seed(sum(map(ord, k)) * 31 + 7); x = fn(); x = phone(x) if deep else x; at = loud(x, .12); x = limit(x * db(-19 + level - at)); np.save(f'/tmp/warm-{k}.npy', x); b = pack(x, 48); row = f'{k}: ' + json.dumps([round(len(x) / SR, 3), 0, base64.b64encode(b).decode()], separators=(',', ':'))
        if re.search(rf'^{k}: \[', t, re.M): t = re.sub(rf'^{k}: \[[^\n]*?\](,?)$', lambda q: row + q[1], t, flags=re.M)
        else: t = t.replace(' SND = {\n', ' SND = {\n' + row + ',\n', 1)
        print(f'{k:9s} {len(x) / SR:.2f}s {len(b) // 1024} KB peak {np.abs(x).max():.2f}', flush=True)
    open(p, 'w').write(t); print(len(re.findall(r'^\w+: \[', t, re.M)), 'sounds,', len(t) // 1024, 'KB')
