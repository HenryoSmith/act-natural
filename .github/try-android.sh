# opens the store build on the emulator, takes pictures, and fails if it crashed or the game never started
mkdir -p check
adb install -r app/build/outputs/apk/store/release/app-store-release.apk
adb logcat -c
adb shell settings put secure immersive_mode_confirmations confirmed      # Android's own full-screen tip would cover the picture
adb shell am start -n com.actnatural.game/.MainActivity
sleep 75
adb exec-out screencap -p > check/1-open.png
read W H <<< "$(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1 | tr x ' ')"
# the screen may go dark on the home screen, but not once a game has begun
lit() { adb shell dumpsys window windows | grep -A40 "Window{.*com.actnatural.game/" | grep -c KEEP_SCREEN_ON; }
echo "kept on, on the home screen: $(lit)" | tee check/lit.txt
adb shell input tap $((W / 2)) $((H * 91 / 100)); sleep 6; on=0; for i in 1 2 3 4 5 6; do adb shell input tap $((W / 2)) $((H * 925 / 1000)); sleep 3; done
for i in $(seq 1 25); do [ "$(lit)" -gt 0 ] && on=$((on + 1)); sleep 1; done; echo "kept on, times out of 25 while a game started: $on" | tee -a check/lit.txt; adb exec-out screencap -p > check/2-play.png
adb shell input keyevent KEYCODE_BACK; sleep 3
adb shell dumpsys activity activities | grep -m3 -E "ResumedActivity|topResumed" > check/after-back.txt
adb shell am start -n com.actnatural.game/.MainActivity; sleep 8
adb exec-out screencap -p > check/3-again.png
# take away the page that draws the game, as Android does when memory runs short: it should open again by itself
adb root; sleep 5; adb wait-for-device
adb shell "ps -A -o PID,NAME | grep sandboxed_process" | tee check/page.txt; for p in $(awk '{print $1}' check/page.txt); do adb shell kill -9 $p; done; sleep 50
adb exec-out screencap -p > check/4-reopened.png
adb shell "ps -A -o PID,NAME | grep sandboxed_process" | tee check/page2.txt; adb logcat -d > check/log.txt
cmp -s check/page.txt check/page2.txt && { echo "::error::The game's page was never closed, so this proves nothing"; exit 1; }
test -s check/page2.txt || { echo "::error::The game's page did not open again after Android closed it"; exit 1; }
grep -E "chromium|FATAL|AndroidRuntime|BillingClient|Ads" check/log.txt | tail -60 > check/short.txt
cat check/after-back.txt; tail -30 check/short.txt
adb shell input tap 5 5
if grep -q "FATAL EXCEPTION" check/log.txt; then grep -A12 "FATAL EXCEPTION" check/log.txt | head -30; echo "::error::The app crashed on Android 16"; exit 1; fi
adb shell pidof com.actnatural.game || { echo "::error::The app closed by itself"; exit 1; }
# small copies go in the log, so they can be looked at without downloading anything
for f in check/1-open.png check/2-play.png check/3-again.png check/4-reopened.png; do python3 -c "
import base64,io,sys
try:
    from PIL import Image
except ImportError:
    import subprocess; subprocess.run([sys.executable,'-m','pip','install','-q','--break-system-packages','pillow']); from PIL import Image
i=Image.open('$f').convert('RGB'); i.thumbnail((400,560)); b=io.BytesIO(); i.save(b,'JPEG',quality=60); print('PIC $f',base64.b64encode(b.getvalue()).decode())"; done
