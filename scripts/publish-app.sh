#!/usr/bin/env bash
# Offers out/openLife-<version>.apk to the phones of this server. scripts/publish-app.sh 0.1.1 3
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p data/app
cp "out/openLife-$1.apk" data/app/new.apk; mv data/app/new.apk data/app/openLife.apk; printf '{"version":"%s","code":%s}\n' "$1" "$2" > data/app/version.json
