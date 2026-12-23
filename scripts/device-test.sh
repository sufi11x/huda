#!/bin/bash
# Installs Huda on the emulator, taps through the main screens and records
# screenshots plus the crash log (logcat). Results go to ./out
set -x
mkdir -p out
APK=android/app/build/outputs/apk/release/app-release.apk
PKG=com.bluecrestlabs.huda
adb install -r -g "$APK"
adb shell pm grant $PKG android.permission.ACCESS_FINE_LOCATION || true
adb shell pm grant $PKG android.permission.POST_NOTIFICATIONS || true
adb shell appops set $PKG SCHEDULE_EXACT_ALARM allow || true
adb emu geo fix 67.0011 24.8607
adb logcat -c
adb shell monkey -p $PKG -c android.intent.category.LAUNCHER 1
sleep 20
n=0
shot() { n=$((n+1)); adb exec-out screencap -p > "out/$(printf %02d $n)-$1.png"; }
alive() {
  if ! adb shell pidof $PKG >/dev/null; then echo "CRASHED after: $1" | tee -a out/result.txt; adb logcat -d > out/logcat-crash.txt; return 1; fi
  echo "ok after: $1" >> out/result.txt
}
tap() {
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1
  adb pull /sdcard/ui.xml /tmp/ui.xml >/dev/null 2>&1
  xy=$(python3 - "$1" <<'PY'
import sys, re, xml.etree.ElementTree as ET
want = sys.argv[1]
try:
    root = ET.parse('/tmp/ui.xml').getroot()
except Exception:
    sys.exit(0)
best = None
for n in root.iter('node'):
    if n.get('class') == 'android.widget.EditText' and not want.startswith('EDIT:'):
        continue
    if want.startswith('EDIT:'):
        if n.get('class') == 'android.widget.EditText':
            x1, y1, x2, y2 = map(int, re.findall(r'\d+', n.get('bounds'))); best = f"{(x1+x2)//2} {(y1+y2)//2}"; break
        continue
    t = (n.get('text') or '').strip(); d = (n.get('content-desc') or '').strip()
    if t == want or d == want or (want.endswith('*') and (t.startswith(want[:-1]) or d.startswith(want[:-1]))):
        x1, y1, x2, y2 = map(int, re.findall(r'\d+', n.get('bounds')))
        best = f"{(x1+x2)//2} {(y1+y2)//2}"
        break
print(best or '')
PY
)
  if [ -z "$xy" ]; then echo "not found: $1" >> out/result.txt; shot "missing-$(echo $1 | tr -c 'a-zA-Z0-9' _)"; return 0; fi
  adb shell input tap $xy
  sleep 3
  shot "$(echo $1 | tr -c 'a-zA-Z0-9' _)"
  alive "$1" || exit 0
}
back() { adb shell input keyevent 4; sleep 2; shot back; alive "back" || exit 0; }

shot start; alive start || exit 0
tap "Begin"
tap "Choose a city instead"
tap "EDIT:"
adb shell input text Karachi; sleep 2
tap "Karachi*"
sleep 3; shot city
tap "Not now"
sleep 3; shot home
tap "Worship"
tap "Trackers"
tap "On time"
back
tap "99 Names"
tap "Ar-Rahman"
back
back
tap "Hadith"
tap "40 Nawawi"
back
tap "Duas"
tap "Travel"
back
back
tap "Evening adhkar"
tap "1 of*"
tap "1 of*"
back
tap "Learn Prayer"
tap "Start step by step"
tap "Next step"
tap "Next step"
back
back
tap "Tasbih"
tap "Tap to count*"
back
tap "Quran"
tap "Mushaf view"
adb shell input swipe 100 900 900 900 300; sleep 2; shot swiped
alive "mushaf swipe" || exit 0
adb shell input tap 540 1200; sleep 2; shot fullscreen
back
tap "Al-Faatiha"
tap "Tafsir"
back
back
tap "Search ayahs"
adb shell input text patience; sleep 4; shot search
alive "search" || exit 0
back
tap "More"
tap "Settings"
adb shell input swipe 540 1800 540 300 400; sleep 1
adb shell input swipe 540 1800 540 300 400; sleep 1
adb shell input swipe 540 1800 540 300 400; sleep 2; shot settings-down
tap "Large"
tap "Largest"
adb shell input swipe 540 1800 540 300 400; sleep 2
tap "Sources and credits"
back
back
tap "Today"
tap "Other days"
back
# --- ads: emulators get Google test ads automatically ---
adb shell am start -n $PKG/.MainActivity >/dev/null 2>&1 || adb shell monkey -p $PKG -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1
sleep 5; shot reopened
tap "Today"
for i in 1 2 3 4; do adb shell input swipe 540 1800 540 300 400; sleep 1; done
sleep 8; shot home-ad; alive "home ad" || exit 0
adb shell am start -n $PKG/.MainActivity >/dev/null 2>&1; sleep 2
tap "More"
for i in 1 2 3; do adb shell input swipe 540 1800 540 300 400; sleep 1; done
sleep 8; shot more-ad; alive "more ad" || exit 0
adb shell input swipe 540 600 540 1800 400; sleep 1
tap "Zakat and sadaqah"
back
sleep 6; shot interstitial; alive "interstitial" || exit 0
adb logcat -d | grep -i "ads\|admob" | tail -80 > out/ads-log.txt
back
sleep 3; shot after-interstitial; alive "after interstitial" || exit 0
echo "finished" >> out/result.txt
adb logcat -d > out/logcat-all.txt
