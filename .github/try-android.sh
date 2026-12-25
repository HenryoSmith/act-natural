# opens the store build on the emulator, takes pictures, and fails if it crashed or the game never started
mkdir -p check
adb install -r app/build/outputs/apk/store/release/app-store-release.apk
adb logcat -c
adb shell settings put secure immersive_mode_confirmations confirmed      # Android's own full-screen tip would cover the picture
adb shell am start -n com.actnatural.game/.MainActivity
sleep 75
adb exec-out screencap -p > check/1-open.png
read W H <<< "$(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1 | tr x ' ')"
adb shell input tap $((W / 2)) $((H * 87 / 100)); sleep 60; adb exec-out screencap -p > check/2-play.png
adb shell input keyevent KEYCODE_BACK; sleep 3
adb shell dumpsys activity activities | grep -m3 -E "ResumedActivity|topResumed" > check/after-back.txt
adb shell am start -n com.actnatural.game/.MainActivity; sleep 8
adb exec-out screencap -p > check/3-again.png
adb logcat -d > check/log.txt
grep -E "chromium|FATAL|AndroidRuntime|BillingClient|Ads" check/log.txt | tail -60 > check/short.txt
cat check/after-back.txt; tail -30 check/short.txt
adb shell input tap 5 5
if grep -q "FATAL EXCEPTION" check/log.txt; then grep -A12 "FATAL EXCEPTION" check/log.txt | head -30; echo "::error::The app crashed on Android 16"; exit 1; fi
adb shell pidof com.actnatural.game || { echo "::error::The app closed by itself"; exit 1; }
# small copies go in the log, so they can be looked at without downloading anything
for f in check/1-open.png check/2-play.png check/3-again.png; do python3 -c "
import base64,io,sys
try:
    from PIL import Image
except ImportError:
    import subprocess; subprocess.run([sys.executable,'-m','pip','install','-q','--break-system-packages','pillow']); from PIL import Image
i=Image.open('$f').convert('RGB'); i.thumbnail((400,560)); b=io.BytesIO(); i.save(b,'JPEG',quality=60); print('PIC $f',base64.b64encode(b.getvalue()).decode())"; done
