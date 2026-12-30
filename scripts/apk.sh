#!/usr/bin/env bash
# Builds the signed Android app and the watch app. Usage: scripts/apk.sh 0.1.0 1
set -euo pipefail
cd "$(dirname "$0")/.."
export OL_VERSION_NAME=${1:-0.1.0} OL_VERSION_CODE=${2:-1}
if [ -f web/package.json ]; then npm run build:mobile; fi
(cd mobile && { [ -d node_modules/@capacitor/cli ] || npm ci --no-audit --no-fund >/dev/null; } && npx cap sync android >/dev/null)
mkdir -p "$HOME/.cache/openlife-gradle" out
docker run --rm -u "$(id -u):$(id -g)" --memory 6g -e HOME=/gradle -e GRADLE_USER_HOME=/gradle \
  -e OL_VERSION_NAME -e OL_VERSION_CODE -e OL_KEYSTORE=/keys/release.jks -e OL_KEYSTORE_PASS_FILE=/keys/keystore.pass \
  -e JAVA_TOOL_OPTIONS=-Djava.net.preferIPv4Stack=true \
  -v "$HOME/.cache/openlife-gradle:/gradle" -v "$HOME/.config/openlife:/keys:ro" -v "$PWD:/w" -w /w/mobile/android \
  openlife-android ./gradlew --no-daemon -q assembleRelease
cp mobile/android/app/build/outputs/apk/release/app-release.apk "out/openLife-$OL_VERSION_NAME.apk"
cp mobile/android/wear/build/outputs/apk/release/wear-release.apk "out/openLife-wear-$OL_VERSION_NAME.apk"
# Each app finds the other by a word in its resources, which the release build once dropped.
for x in "openLife-$OL_VERSION_NAME:openlife_phone" "openLife-wear-$OL_VERSION_NAME:openlife_watch"; do
  docker run --rm -v "$PWD/out:/o:ro" openlife-android sh -c '"$(ls -d /opt/android/build-tools/* | tail -1)/aapt2" dump resources "/o/$1.apk" | grep -c "$2" >/dev/null' sh "${x%%:*}" "${x##*:}" || { echo "${x%%:*}.apk has lost ${x##*:}: phone and watch would not find each other"; exit 1; }
done
ls -lh "out/openLife-$OL_VERSION_NAME.apk" "out/openLife-wear-$OL_VERSION_NAME.apk"
