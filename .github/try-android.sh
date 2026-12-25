# opens the store build on the emulator, takes pictures, and fails if it crashed or the game never started
mkdir -p check
adb install -r app/build/outputs/apk/store/release/app-store-release.apk
adb logcat -c
adb shell am start -n com.actnatural.game/.MainActivity
sleep 45
adb exec-out screencap -p > check/1-open.png
adb shell input keyevent KEYCODE_BACK; sleep 3
adb shell dumpsys activity activities | grep -m3 -E "ResumedActivity|topResumed" > check/after-back.txt
adb shell am start -n com.actnatural.game/.MainActivity; sleep 8
adb exec-out screencap -p > check/2-again.png
adb logcat -d > check/log.txt
grep -E "chromium|FATAL|AndroidRuntime|BillingClient|Ads" check/log.txt | tail -60 > check/short.txt
cat check/after-back.txt; tail -30 check/short.txt
if grep -q "FATAL EXCEPTION" check/log.txt; then grep -A12 "FATAL EXCEPTION" check/log.txt | head -30; echo "::error::The app crashed on Android 16"; exit 1; fi
adb shell pidof com.actnatural.game || { echo "::error::The app closed by itself"; exit 1; }
