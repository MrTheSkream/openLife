#!/usr/bin/env bash
# Checks everything, then updates the running server. A failed check stops it.
set -euo pipefail
cd "$(dirname "$0")/.."
npx tsc -p tsconfig.json --noEmit; npx vitest run >/tmp/openlife-test.log 2>&1 || { tail -40 /tmp/openlife-test.log; exit 1; }
npm run build >/dev/null 2>&1; npm run build:mobile >/dev/null 2>&1; R=$(e2e/run.sh "${TMPDIR:-/tmp}/openlife-e2e") || { echo "$R"; exit 1; }; if grep -q FAIL <<<"$R"; then echo "$R"; exit 1; fi
docker compose build -q; docker compose up -d 2>/dev/null
for i in $(seq 1 20); do sleep 1; curl -fsS "http://127.0.0.1:${HOST_PORT:-7012}/api/health" >/dev/null 2>&1 && { echo "deployed $(git rev-parse --short HEAD)"; exit 0; }; done
docker compose logs --tail 20; exit 1
