# turns every sound into a format all iPhones can open. Used by the iPhone app and by the version people play in Safari: python3 sounds.py <game folder>
import base64, concurrent.futures as cf, os, re, subprocess, sys, tempfile
SOUNDS = os.path.join(sys.argv[1], 'js/sounds.js')
src = open(SOUNDS, encoding='utf8').read()
row = re.compile(r'^(\w+): \[([\d.]+),(\d),"([^"]+)"\]', re.M)
def turn(m):
    with tempfile.TemporaryDirectory() as d:
        a, b = d + '/a.ogg', d + '/b.m4a'; open(a, 'wb').write(base64.b64decode(m[4]))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-c:a', 'aac', '-b:a', '80k', b], check=True)
        return m[1], f'{m[1]}: [{m[2]},{m[3]},"{base64.b64encode(open(b, "rb").read()).decode()}"]'
with cf.ThreadPoolExecutor(os.cpu_count()) as pool: new = dict(pool.map(turn, row.finditer(src)))
assert len(new) > 60, 'the sounds were not found'
open(SOUNDS, 'w', encoding='utf8').write(row.sub(lambda m: new[m[1]], src))
print(len(new), 'sounds,', os.path.getsize(SOUNDS) // 1024, 'KB')
