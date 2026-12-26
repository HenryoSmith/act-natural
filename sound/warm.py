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
@warm('chord', 4)           # something properly earned: D major lifting into a wide G major, on brass, vibes and drums
def _():
    d = 1.7; at = .17; c = lambda t, l, v, *p: [(t, l, q, v) for q in p]
    x = even(inst(c(0, .13, .8, 50, 57, 62, 66) + c(at, .75, .95, 55, 62, 67, 71, 74), 61, d)) * .8 + even(inst(c(0, .12, .8, 74, 78, 81) + c(at, 1.2, .9, 79, 83, 86, 91), 11, d)) * .55 + even(inst(c(at, 1., .8, 91, 95), 9, d)) * .22 + even(inst([(0, .1, 50, .7), (at, .7, 43, .95)], 47, d)) * .55
    return fades(room(lp(x, 8000, 1) * curve(d, (0, 1), (.8, .85), (d, .15), exp=False), .9, .2, 5000, tail=False)[:N(d)], .001, .5)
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
def fanfare(d, tune_, chords, drums, choir=()):
    x = even(inst(tune_, 56, d)) * .55 + even(inst(chords, 61, d)) * .8 + even(inst([(t, l, p - 12, v) for t, l, p, v in chords], 57, d)) * .6 + even(inst(chords, 60, d)) * .5 + even(inst(drums, 47, d)) * .9
    if choir: x += even(inst(choir, 52, d)) * .7
    return x
crash = lambda d, at, g: pad(np.concatenate([np.zeros(N(at)), lp(even(inst([(0, 2., 49, .8)], 48, 2.4, True)), 6000, 1) * g]), N(d))
@warm('hatwin', 5, 1)
def _():
    d = 3.; T_ = [(0, .12, 67, .85), (.15, .12, 67, .85), (.30, .12, 67, .85), (.45, .42, 72, .9), (.90, .2, 74, .85), (1.12, 1.5, 79, .95)]; c = lambda t, l, *p: [(t, l, q, .85) for q in p]
    return fades(room(lp(fanfare(d, T_, c(0, .12, 55, 59, 62) + c(.30, .12, 55, 59, 62) + c(.45, .42, 60, 64, 67) + c(.90, .2, 57, 62, 66) + c(1.12, 1.4, 55, 59, 62, 67), [(0, .3, 43, .8), (.45, .3, 48, .9), (.90, .2, 50, .9), (1.12, 1.4, 43, 1.)]) + crash(d, 1.12, .35), 7500, 1), 1.1, .22, 4800, tail=False)[:N(d)], .002, .9)
@warm('crownwin', 6, 1)
def _():
    d = 6.6; c = lambda t, l, *p: [(t, l, q, .9) for q in p]
    T_ = [(0, .16, 62, .85), (.2, .16, 62, .85), (.4, .7, 67, .95), (1.15, .3, 69, .9), (1.5, .7, 71, .95), (2.25, .16, 71, .85), (2.45, .16, 72, .85), (2.65, .7, 74, .95), (3.4, .3, 72, .9), (3.75, .35, 71, .9), (4.15, 2., 79, 1.)]
    ch = c(0, .3, 55, 59, 62) + c(.4, .7, 55, 59, 62) + c(1.15, .3, 57, 62, 66) + c(1.5, .7, 59, 62, 67) + c(2.25, .36, 60, 64, 67) + c(2.65, .7, 55, 59, 62, 67) + c(3.4, .3, 60, 64, 67) + c(3.75, .35, 57, 62, 66) + c(4.15, 2., 55, 59, 62, 67, 71)
    dr = [(.4, .6, 43, .95), (1.15, .2, 50, .85), (1.5, .6, 47, .9), (2.65, .6, 43, .95), (3.4, .2, 48, .9)] + [(3.7 + i * .07, .08, 50, .5 + i * .07) for i in range(6)] + [(4.15, 1.8, 43, 1.)]; return fades(room(lp(fanfare(d, T_, ch, dr, c(1.5, .7, 62, 67, 71) + c(2.65, 1.4, 62, 67, 71) + c(4.15, 2.1, 67, 71, 74, 79)) + crash(d, .4, .25) + crash(d, 4.15, .5), 7500, 1), 1.4, .25, 4800, tail=False)[:N(d)], .002, 1.6)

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
