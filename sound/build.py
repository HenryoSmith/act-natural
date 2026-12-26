"""python3 sound/build.py : makes every sound, brings them all to the same loudness, and packs them into the game (js/sounds.js).
Needs numpy, scipy, numba and ffmpeg. To use a recording of your own instead, put it in sound/own/ as name.wav (the names are listed in js/sounds.js)."""
import base64, json, os, subprocess, sys, tempfile
import numpy as np
from scipy.signal import butter, sosfilt, lfilter
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
from dsp import SR, N, db
if os.environ.get('WARM_ONLY'): S, L = {}, {}      # sound/warm.py only wants the tools below
else:
    from effects import S, phone, seed
    from loops import L
    from warm import W
    for k, (fn, level, deep) in W.items(): seed(sum(map(ord, k)) * 31 + 7); x = fn(); S[k] = (phone(x) if deep else x, level)
def weigh(x):
    """how loud it seems on a phone speaker: no deep bass, and the ear's extra sensitivity to the upper middle"""
    x = sosfilt(butter(2, 230 / (SR / 2), 'highpass', output='sos'), x, axis=0); b, a = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1., -1.69065929318241, .73248077421585]; return lfilter(b, a, x, axis=0)
def loud(x, win):
    y = weigh(x) ** 2; y = y if y.ndim == 1 else y.mean(1); n = min(len(y), N(win)); c = np.cumsum(np.concatenate([[0], y])); return 10 * np.log10(max(1e-12, ((c[n:] - c[:-n]) / n).max()))
def limit(x, top=.89):
    """rounds off the odd peak instead of clipping it"""
    m = np.abs(x); k = top * .7; return np.where(m > k, np.sign(x) * (k + (top - k) * np.tanh((m - k) / (top - k))), x)
def own(name):
    p = f'{here}/own/{name}.wav'
    if not os.path.exists(p): return None
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; return np.frombuffer(raw, np.float32).astype(float)
def pack(x, kbps):
    ch = 1 if x.ndim == 1 else 2
    with tempfile.TemporaryDirectory() as d:
        out = d + '/a.ogg'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-c:a', 'libopus', '-b:a', f'{kbps}k', '-vbr', 'on', '-application', 'audio', '-map_metadata', '-1', '-fflags', '+bitexact', out], input=x.astype(np.float32).tobytes(), check=True); return open(out, 'rb').read()
# made, but not in the game: what you do is played by js/acts.js instead
OFF = set('horn pop1 pop2 pop3 pop4 gulp1 gulp2 gulp3 steal aboard stray grab thunk smash1 smash2 smash3 wood1 wood2 metal1 metal2 leaf1 leaf2 soft1 soft2 small1 small2 small3 stomp1 stomp2 boom swallow megaend beep go danger spotted phew scream1 scream2 scream3 scream4 wee1 wee2 wee3 trainon trainoff bite squish tap hammer feet stream lift faster tick warp launch land clang'.split())
EDGE = .12                                                     # loops carry a little of themselves before and after, so the join is never at the edge of the file
def main():
    files, size, table = {}, 0, []
    for name, (x, level) in S.items():
        if name in OFF: continue
        x = own(name) if own(name) is not None else x; at = loud(x, .12); x = limit(x * db(-19 + level - at)); b = pack(x, 44); files[name] = [round(len(x) / SR, 3), 0, base64.b64encode(b).decode()]; size += len(b); table.append((name, at, np.abs(x).max(), len(b)))
    for name, (x, level) in L.items():
        if name in OFF: continue
        x = own(name) if own(name) is not None else x; at = loud(x, 1.5 if len(x) / SR > 2.5 else 1.); x = limit(x * db(-21 + level - at)); n = N(EDGE); y = np.concatenate([x[-n:], x, x[:n]]); b = pack(y, 30 if x.ndim == 2 else 30); files[name] = [round(len(x) / SR, 5), 1, base64.b64encode(b).decode()]; size += len(b); table.append((name, at, np.abs(x).max(), len(b)))
    out = here + '/../app/src/main/assets/game/js/sounds.js'
    with open(out, 'w') as f:
        f.write("// every sound in the game, made by sound/build.py. Don't edit by hand: name: [seconds, 1 if it goes round and round, the sound itself]\nconst SND_EDGE = %s, SND = {\n" % EDGE); f.write(',\n'.join(f'{k}: {json.dumps(v, separators=(",", ":"))}' for k, v in files.items())); f.write('\n};\n')
    print(len(files), 'sounds,', round(size / 1024), 'KB, file', round(os.path.getsize(out) / 1024), 'KB')
    if '-v' in sys.argv: [print(f'{a:10s} was {b:6.1f} peak {c:.2f} {d}b') for a, b, c, d in table]
if __name__ == '__main__': main()
