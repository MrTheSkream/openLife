#!/usr/bin/env bash
# Fresh server on a scratch database, then the walk-through in a real browser.
set -euo pipefail
cd "$(dirname "$0")/.."; OUT=${1:-/tmp/openlife-e2e}; mkdir -p "$OUT"; rm -f "$OUT"/*.png; DATA=$(mktemp -d)
PORT=7099 PUBLIC_URL=http://localhost:7099 DATA_DIR=$DATA SETUP_CODE=SETUP12345 node server/src/main.ts >"$OUT/server.log" 2>&1 & PID=$!
DATA2=$(mktemp -d); PORT=7098 PUBLIC_URL=http://localhost:7098 DATA_DIR=$DATA2 SETUP_CODE=SETUP12345 node server/src/main.ts >"$OUT/server2.log" 2>&1 & PID2=$!
trap 'kill $PID $PID2; rm -rf "$DATA" "$DATA2"' EXIT; sleep 1.5
docker run --rm --network host -v "$PWD:/w:ro" -v "$OUT:/out" -w /w -u "$(id -u):$(id -g)" -e HOME=/tmp mcr.microsoft.com/playwright:v1.64.1-noble node e2e/oauth.mjs http://localhost:7098 /out
docker run --rm --network host -e DARK="${DARK:-}" -v "$PWD:/w:ro" -v "$OUT:/out" -w /w -u "$(id -u):$(id -g)" -e HOME=/tmp mcr.microsoft.com/playwright:v1.64.1-noble node e2e/run.mjs http://localhost:7099 /out
