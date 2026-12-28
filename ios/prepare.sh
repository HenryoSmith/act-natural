#!/bin/bash
# puts the game inside the iPhone app: the store switch, sounds in a format every iPhone can open, and room for the notch
set -e
cd "$(dirname "$0")"
rm -rf game; cp -R ../app/src/main/assets/game game
cp ../app/src/store/assets/game/js/build.js game/js/build.js
python3 sounds.py game
python3 - <<'PY'
page = open('game/index.html', encoding='utf8').read()
assert page.count('width=device-width,') == 1
open('game/index.html', 'w', encoding='utf8').write(page.replace('width=device-width,', 'width=device-width,viewport-fit=cover,'))
PY
grep -q "TEST_BUILD = false" game/js/build.js
