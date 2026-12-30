#!/usr/bin/env bash
# Runs the watch tests on the device started by emulator.sh. The watch app has the same name as the phone app, so it
# takes its place there: run emutest.sh afterwards to put the phone app back. With a Wear OS emulator, set ADB instead.
set -euo pipefail
cd "$(dirname "$0")/.."; P=app.openlife; ADB=${ADB:-"docker exec ol-emu adb"}; OUT=${APK_DIR:-/wear}
docker run --rm -u "$(id -u):$(id -g)" --memory 5g -e HOME=/gradle -e GRADLE_USER_HOME=/gradle -e JAVA_TOOL_OPTIONS=-Djava.net.preferIPv4Stack=true -v ~/.cache/openlife-gradle:/gradle -v "$PWD:/w" -w /w/mobile/android openlife-android ./gradlew --no-daemon -q :wear:assembleDebug :wear:assembleDebugAndroidTest
if [ "$OUT" = /wear ]; then docker exec ol-emu rm -rf /wear; docker cp -q mobile/android/wear/build/outputs/apk ol-emu:/wear; fi
$ADB uninstall $P >/dev/null 2>&1 || true
$ADB install -r -g "$OUT/debug/wear-debug.apk" >/dev/null; $ADB install -r -g "$OUT/androidTest/debug/wear-debug-androidTest.apk" >/dev/null
$ADB shell am instrument -w $P.test/androidx.test.runner.AndroidJUnitRunner
