# opens the app on a pretend iPhone, waits for its self-check, and takes pictures
mkdir -p check
APP=ios/build/sim/Build/Products/Debug-iphonesimulator/ActNatural.app
xcrun simctl list devices available | grep -E "iPhone" | head -20
ID=$(xcrun simctl list devices available | grep -E "iPhone 17 Pro Max" | tail -1 | grep -oE "[0-9A-F-]{36}"); [ -n "$ID" ] || ID=$(xcrun simctl list devices available | grep -E "iPhone" | tail -1 | grep -oE "[0-9A-F-]{36}")
xcrun simctl boot "$ID"; xcrun simctl bootstatus "$ID" -b
xcrun simctl install "$ID" "$APP"
SIMCTL_CHILD_SELF_CHECK=1 xcrun simctl launch "$ID" com.actnatural.game
sleep 12; xcrun simctl io "$ID" screenshot check/1-open.png
DATA=$(xcrun simctl get_app_container "$ID" com.actnatural.game data)
for i in $(seq 1 90); do sleep 5; [ $((i % 6)) = 0 ] && xcrun simctl io "$ID" screenshot "check/run-$(printf %02d $i).png" >/dev/null 2>&1; [ -f "$DATA/Documents/check.json" ] && break; done; xcrun simctl io "$ID" screenshot check/last.png >/dev/null 2>&1
echo "--- steps"; cat "$DATA/Documents/steps.txt"
# small copies go in the log, so they can be looked at without downloading anything
for f in check/1-open.png check/run-12.png check/last.png; do [ -f "$f" ] || continue; sips -Z 560 -s format jpeg -s formatOptions 55 "$f" --out /tmp/small.jpg >/dev/null; echo "PIC $f $(base64 -i /tmp/small.jpg | tr -d "\n")"; done
cp "$DATA/Documents/check.json" check/ 2>/dev/null
xcrun simctl spawn "$ID" log show --last 6m --predicate 'process == "ActNatural"' --style compact 2>/dev/null | tail -200 > check/log.txt; grep -iE "error|fault|webkit|jetsam" check/log.txt | tail -15 | cut -c1-240
cat check/check.json || { echo "::error::The self-check never finished"; exit 1; }
python3 - <<'PY'
import json, sys
try: r = json.load(open('check/check.json'))
except Exception as e: print('::error::' + open('check/check.json').read()[:800].replace('\n', ' ')); sys.exit(1)
bad = []
a, b = r.get('sounds', '0/1').split('/')
if a != b or r.get('short'): bad.append(f"sounds {a} of {b}, short {r.get('short')}")
if not r.get('started'): bad.append('the game never started')
if not r.get('webgl'): bad.append('no 3D')
if r.get('broken'): bad.append(f"maps that failed: {r['broken']}")
if r.get('errors'): bad.append('errors: ' + ' | '.join(r['errors'][:5]))
if r.get('tools'): bad.append('the testing tools are in it')
if any(m['mode'] != 'play' for m in r.get('maps', {0: {'mode': ''}}).values()): bad.append('a map did not start')
print(('::error::' + '; '.join(bad)) if bad else '::notice title=The iPhone version works::' + json.dumps(r)[:900]); sys.exit(bool(bad))
PY
