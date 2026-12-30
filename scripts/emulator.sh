#!/usr/bin/env bash
# Starts a throwaway Android 16 phone, installs the test build and runs the Health Connect tests on it.
# Leaves the phone running as container "ol-emu" (adb inside it). Stop with: docker rm -f ol-emu
set -euo pipefail
cd "$(dirname "$0")/.."; P=app.openlife
docker rm -f ol-emu >/dev/null 2>&1 || true
docker run -d --name ol-emu  -e PATH=/opt/java/openjdk/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:/opt/android/emulator:/opt/android/platform-tools --device /dev/kvm --memory 5g --shm-size 1g -p 127.0.0.1:9333:9333 -v "$PWD/mobile/android/app/build/outputs/apk:/apk:ro" openlife-emulator \
  sh -c 'exec emulator -avd t -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -no-snapshot -memory 3072 -cores 4 -partition-size 3000' >/dev/null
docker exec ol-emu sh -c 'timeout 240 adb wait-for-device; for i in $(seq 1 120); do [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d "\r")" = 1 ] && break; sleep 2; done; adb shell getprop ro.build.version.release; sleep 5
adb install -r -g /apk/debug/app-debug.apk && adb install -r -g /apk/androidTest/debug/app-debug-androidTest.apk'
docker exec ol-emu sh -c "for p in \$(adb shell dumpsys package $P | grep -oE 'android.permission.health.[A-Z_]+' | sort -u); do adb shell pm grant $P \$p 2>&1 | head -1; done; adb shell am instrument -w $P.test/androidx.test.runner.AndroidJUnitRunner" 
