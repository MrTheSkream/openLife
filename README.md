# openLife

Food, training, sleep, steps, heart rate and weight in one app, on your own server.
Free software (AGPL-3.0). No ads, no tracking, no subscription.

- **One day, one screen**: what is left to eat, last night, steps, pulse, weight and today's workout.
- **Food**: 3,400 everyday foods in French and English (Ciqual 2025), branded products and barcodes (Open Food Facts), meals described in plain words, recipes (typed, pasted or from a link), planning, shopping list, vitamins and minerals.
- **Training**: 200 exercises with our own animations, routines, supersets and circuits, rest timer, five progression rules, records, plates, planned lighter weeks, muscle map.
- **Health**: the Android app reads Health Connect (Samsung Health, Fitbit, Garmin, Withings…) and sends it to your server every hour.
- **Honest maths**: your real daily burn is measured from what you eat and how your weight moves, and every number is explained.
- **Assistants**: a built-in MCP server with OAuth, so Claude or another assistant can read your data and log what you tell it.
- Works offline, syncs between devices, imports Strong, Hevy, MyFitnessPal, Cronometer and CSV, exports everything.

## Run it

```bash
cp .env.example .env     # set PUBLIC_URL to your https address
mkdir data && docker compose up -d --build
docker compose logs      # shows the setup code for the first account
```

Put any reverse proxy with HTTPS in front of port 7012 and send `X-Forwarded-For`.

| Script | |
|---|---|
| `scripts/deploy.sh` | types, tests, a walk through the real app in a browser, then update |
| `scripts/apk.sh 0.1.1 3` | builds the signed Android app in Docker (`docker/android.Dockerfile`) |
| `scripts/publish-app.sh 0.1.1 3` | offers that app to the phones of this server |
| `scripts/emulator.sh` | runs the Health Connect tests on a throwaway Android phone |
| `scripts/backup.sh` | copy of the database and photos |

## How it is made

`shared/` holds the data formats and every calculation, used by the app, the server and the assistant tools alike.
`server/` is Node with SQLite. `web/` is React, and the same build runs inside the Android app in `mobile/`.
Each piece of data is a record; the newest edit wins, and devices only exchange what changed.

## Credits

Foods: Ciqual 2025, Anses, CC BY 4.0, [doi 10.5281/zenodo.17550133](https://doi.org/10.5281/zenodo.17550133), and [Open Food Facts](https://openfoodfacts.org), ODbL.
Fonts: Bricolage Grotesque and Figtree, OFL. Icons: Lucide, ISC. Barcodes: zxing-wasm, MIT.
Exercise names, animations and the muscle map were made for openLife.

openLife gives general guidance, not medical advice.
