#!/usr/bin/env bash
# The short film of the README (assets/demo.gif), played by the online demo.
set -euo pipefail
cd "$(dirname "$0")/.."; npm run build:demo >/dev/null 2>&1; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir "$T/site" "$T/out"; cp -r out/demo "$T/site/openLife"
docker run --rm --cpus 2 --memory 2g -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD:/w:ro" -v "$T:/t" -w /w mcr.microsoft.com/playwright:v1.64.1-noble bash -c '(cd /t/site && python3 -m http.server 8099 --bind 127.0.0.1 >/dev/null 2>&1 &); sleep 1; node e2e/film.mjs http://127.0.0.1:8099/openLife/ /t/out'
python3 -m venv "$T/venv"; "$T/venv/bin/pip" -q install pillow
"$T/venv/bin/python" - "$T/out" <<'P'
import json, sys
from PIL import Image
d = sys.argv[1] + '/'; frames = json.load(open(d + 'frames.json')); images = [Image.open(d + f).convert('RGB').resize((340, 680), Image.LANCZOS) for f, _ in frames]
# One palette for the whole film: colours do not jump from one frame to the next.
sheet = Image.new('RGB', (340 * len(images), 680)); [sheet.paste(m, (340 * i, 0)) for i, m in enumerate(images)]
palette = sheet.quantize(255, method=Image.Quantize.MEDIANCUT); images = [m.quantize(palette=palette, dither=Image.Dither.NONE) for m in images]
images[0].save('assets/demo.gif', save_all=True, append_images=images[1:], duration=[t for _, t in frames], loop=0, optimize=True)
P
ls -lh assets/demo.gif
