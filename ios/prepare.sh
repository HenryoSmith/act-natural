#!/bin/bash
# puts the game inside the iPhone app: the store switch, sounds in a format every iPhone can open, and room for the notch
set -e
cd "$(dirname "$0")"
rm -rf game; cp -R ../app/src/main/assets/game game
cp ../app/src/store/assets/game/js/build.js game/js/build.js
python3 - <<'PY'
import base64, concurrent.futures as cf, os, re, subprocess, tempfile
page = open('game/index.html', encoding='utf8').read()
assert page.count('width=device-width,') == 1
open('game/index.html', 'w', encoding='utf8').write(page.replace('width=device-width,', 'width=device-width,viewport-fit=cover,'))
src = open('game/js/sounds.js', encoding='utf8').read()
row = re.compile(r'^(\w+): \[([\d.]+),(\d),"([^"]+)"\]', re.M)
def turn(m):
    with tempfile.TemporaryDirectory() as d:
        a, b = d + '/a.ogg', d + '/b.m4a'; open(a, 'wb').write(base64.b64decode(m[4]))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-c:a', 'aac', '-b:a', '80k', b], check=True)
        return m[1], f'{m[1]}: [{m[2]},{m[3]},"{base64.b64encode(open(b, "rb").read()).decode()}"]'
with cf.ThreadPoolExecutor(os.cpu_count()) as pool: new = dict(pool.map(turn, row.finditer(src)))
assert len(new) > 100, 'the sounds were not found'
open('game/js/sounds.js', 'w', encoding='utf8').write(row.sub(lambda m: new[m[1]], src))
print(len(new), 'sounds,', os.path.getsize('game/js/sounds.js') // 1024, 'KB')
PY
grep -q "TEST_BUILD = false" game/js/build.js
