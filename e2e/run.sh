#!/usr/bin/env bash
# Walks through the real app in a real browser, each part on a fresh server with a scratch database.
# e2e/run.sh [folder for screenshots] [part …]   parts: oauth run exercises session lifts plans more progress food coach platform units live foodphone
set -euo pipefail
cd "$(dirname "$0")/.."; OUT=${1:-/tmp/openlife-e2e}; [ $# -gt 0 ] && shift; mkdir -p "$OUT"; rm -f "$OUT"/*.png
FAILED=0; P=${OL_E2E_PORT:-7098}; PIDS=(); TMP=$(mktemp -d); trap 'kill "${PIDS[@]}" 2>/dev/null; rm -rf "$TMP"' EXIT
# part name, then the settings of its server
walk() {
  local part=$1 port=$P; shift; P=$((P + 1))
  [[ " $PARTS " == *" $part "* ]] || return 0
  mkdir "$TMP/$part"; env PORT=$port PUBLIC_URL=http://localhost:$port DATA_DIR="$TMP/$part" SETUP_CODE=SETUP12345 "$@" node server/src/main.ts >"$OUT/server-$part.log" 2>&1 & PIDS+=($!)
  for _ in $(seq 40); do curl -fs "localhost:$port/api/health" >/dev/null 2>&1 && break; sleep 0.25; done
  browse "$part" "$port"
}
browse() {
  docker run --rm --network host -e DARK="${DARK:-}" -v "$PWD:/w:ro" -v "$OUT:/out" -w /w -u "$(id -u):$(id -g)" -e HOME=/tmp mcr.microsoft.com/playwright:v1.64.1-noble \
    node "e2e/$1.mjs" "http://localhost:$2" /out ${FAKE:-} || { echo "FAIL $1 stopped"; FAILED=1; }
}
PARTS="${*:-oauth run exercises session lifts plans more progress food coach platform units live foodphone}"
# exercises walks on the account that run makes.
[[ " $PARTS " != *" exercises "* || " $PARTS " == *" run "* ]] || PARTS="run $PARTS"
FAKEPORT=$P; P=$((P + 1))
walk oauth
RUN=$P; walk run
[[ " $PARTS " != *" exercises "* ]] || browse exercises $RUN # on the account made by run
walk session
walk lifts
walk plans
walk more
walk progress FOOD_LOOKUP=off
if [[ " $PARTS " == *" food "* || " $PARTS " == *" coach "* ]]; then node e2e/fake.mjs $FAKEPORT & PIDS+=($!); fi
FAKE=http://127.0.0.1:$FAKEPORT walk food AI_LOCAL_NETWORK=true HEVY_URL=http://127.0.0.1:$FAKEPORT
FAKE=http://127.0.0.1:$FAKEPORT walk coach AI_LOCAL_NETWORK=true
if [[ " $PARTS " == *" platform "* ]]; then PFAKE=$P; P=$((P + 1)); node e2e/fakes.mjs $PFAKE & PIDS+=($!); FAKE=http://127.0.0.1:$PFAKE walk platform ALLOW_PRIVATE_HOSTS=127.0.0.1 STRAVA_URL=http://127.0.0.1:$PFAKE; fi
walk units
# The page of the Android app, with the phone played by the script. Needs npm run build:mobile first.
if [ -f mobile/www/index.html ]; then walk live WEB_DIR=mobile/www; walk foodphone WEB_DIR=mobile/www; elif [[ " $PARTS " == *" live "* || " $PARTS " == *" foodphone "* ]]; then echo 'skip live, foodphone: npm run build:mobile first'; fi
exit $FAILED
