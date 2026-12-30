#!/usr/bin/env bash
# Screenshots of the real app with invented data, in assets/screenshots.
set -euo pipefail
cd "$(dirname "$0")/.."; npm run build >/dev/null 2>&1; mkdir -p assets/screenshots; T=$(mktemp -d); PIDS=""
trap 'kill $PIDS 2>/dev/null; rm -rf "$T"' EXIT; export TZ=Europe/Paris
for L in en fr; do P=$([ $L = en ] && echo 7172 || echo 7173); mkdir "$T/$L"
  PORT=$P PUBLIC_URL=http://localhost:$P DATA_DIR=$T/$L SETUP_CODE=SETUP12345 FOOD_LOOKUP=off node server/src/main.ts >/dev/null 2>&1 & PIDS="$PIDS $!"; sleep 1.5
  TOK=$(curl -s localhost:$P/api/auth/register -H 'content-type: application/json' -d '{"name":"Alex","password":"demo demo demo","code":"SETUP12345","device":"demo"}' | sed 's/.*"token":"\([^"]*\)".*/\1/')
  node scripts/demo.mjs http://localhost:$P "$TOK" $L
done
docker run --rm --network host -e TZ=Europe/Paris -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD:/w" -w /w mcr.microsoft.com/playwright:v1.64.1-noble node e2e/screenshots.mjs
