#!/usr/bin/env bash
# Rebuilds the test app and runs it again on the phone started by emulator.sh
set -euo pipefail
cd "$(dirname "$0")/.."; P=app.openlife
docker run --rm -u "$(id -u):$(id -g)" --memory 4g -e HOME=/gradle -e GRADLE_USER_HOME=/gradle -e JAVA_TOOL_OPTIONS=-Djava.net.preferIPv4Stack=true -v ~/.cache/openlife-gradle:/gradle -v "$PWD:/w" -w /w/mobile/android openlife-android ./gradlew --no-daemon -q assembleDebug assembleDebugAndroidTest 2>&1 | grep -E '^e:|FAIL' || true
docker exec ol-emu sh -c "adb install -r -g /apk/debug/app-debug.apk >/dev/null && adb install -r -g /apk/androidTest/debug/app-debug-androidTest.apk >/dev/null; for p in \$(adb shell dumpsys package $P | grep -oE 'android.permission.health.[A-Z_]+' | sort -u); do adb shell pm grant $P \$p >/dev/null 2>&1; done; adb shell am instrument -w $P.test/androidx.test.runner.AndroidJUnitRunner"
