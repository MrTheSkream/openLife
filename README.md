<p align="center"><img src="assets/banner.png" alt="openLife: food, training, sleep and heart in one app. Free, open source, and on your own server."></p>

<div align="center">

[![Checks](https://github.com/MrTheSkream/openLife/actions/workflows/checks.yml/badge.svg)](https://github.com/MrTheSkream/openLife/actions/workflows/checks.yml)
[![Licence: AGPL-3.0](https://img.shields.io/badge/licence-AGPL--3.0-1f3fd6)](LICENSE)
![Android 8 or newer](https://img.shields.io/badge/Android-8%2B-0b7d70)
![Self-hosted](https://img.shields.io/badge/self--hosted-Docker-6a43d9)

**English** · [Français](README.fr.md)

[Features](#features) · [Install](#install) · [Android app](#android-app) · [Connect Claude](#connect-an-assistant) · [Docs](#documentation) · [Changelog](CHANGELOG.md)

</div>

Most people who look after themselves end up with one app for meals, one for the gym, one for sleep and one for the scale, and none of them talk to each other. openLife keeps all of it in one place, on a server you own. No ads, no tracking, no subscription.

> [!NOTE]
> openLife is young and in active development. Keep a backup, and expect things to move.

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/en-today-dark.png"><img src="assets/screenshots/en-today-light.png" width="196" alt="Today: what is left to eat, last night, steps, pulse, weight and the planned workout"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/en-session-dark.png"><img src="assets/screenshots/en-session-light.png" width="196" alt="A workout in progress with sets to tick and the rest timer"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/en-sleep-dark.png"><img src="assets/screenshots/en-sleep-light.png" width="196" alt="Sleep: last night with its stages, and the week"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/en-weight-dark.png"><img src="assets/screenshots/en-weight-light.png" width="196" alt="Weight: weigh-ins as dots and the trend as a line"></picture>
</p>

## Why openLife

- **The whole day on one line.** Your night, your meals and your workout sit on the same 24 hours, so you see how they fit together.
- **It measures what you really burn.** Formulas guess. openLife compares what you ate with how your weight moved, and tells you how sure it is.
- **It explains its numbers.** Every calorie target and every weight it suggests comes with the reason.
- **Your assistant can use it.** Claude, or any assistant that speaks MCP, can read your data and log the meal you just described.
- **It is yours.** One small container, one database file, a full export at any time.

## Features

### Food
- 3,400 everyday foods in French and English with up to 30 nutrients, from the official French table (Ciqual 2025)
- Branded products and barcode scanner through Open Food Facts, with Nutri-Score, NOVA and allergen warnings
- Type a meal in plain words: "2 eggs, 150 g potatoes and a courgette"
- Recipes typed, pasted as a list or read from a link, saved meals, lunch boxes for tomorrow
- A day planned from meals you really eat, and the shopping list that goes with it
- Vitamins and minerals, with "data missing" instead of a false alarm
- Water, supplements and fasting, if you want them

### Training
- Routines by weekday or in rotation, supersets, circuits, warm-ups, drop sets, timed work and cardio
- 206 exercises with animations drawn for openLife, and as many of your own as you like
- Weights filled in from last time, rest timer, records, plate calculator
- Five ways to progress, from simple linear to double progression, and planned lighter weeks
- Sets done with a band or a machine's help never count as unassisted records
- A muscle map: trained, recovering, neglected

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/en-train-dark.png"><img src="assets/screenshots/en-train-light.png" width="196" alt="Training: the week, the workout planned today and the routines"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/en-exercise-dark.png"><img src="assets/screenshots/en-exercise-light.png" width="196" alt="An exercise with its animation, records and estimated one-rep max"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/en-muscles-dark.png"><img src="assets/screenshots/en-muscles-light.png" width="196" alt="The muscle map and sets per muscle"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/en-report-dark.png"><img src="assets/screenshots/en-report-light.png" width="196" alt="The weekly report"></picture>
</p>

### Health
- Steps, sleep with its stages, heart rate, resting pulse, HRV, weight and activities from Health Connect: Samsung Health, Fitbit, Garmin, Withings and others
- Sent every hour, even with the app closed
- Weight trend that ignores a salty meal, measurements, before and after photos

### Everyday
- Works offline and syncs when the network is back
- French and English, light and dark, four text sizes
- Passkeys, passwords or a one-time code; several people on one server
- Imports from Strong, Hevy, MyFitnessPal, Cronometer and CSV, with undo
- A read-only link for a coach or a doctor, which you can turn off

## Install

You need Docker and an address with HTTPS.

```bash
git clone https://github.com/MrTheSkream/openLife.git && cd openLife
cp .env.example .env          # set PUBLIC_URL to your https address
mkdir data
docker compose up -d --build
docker compose logs           # shows the setup code for the first account
```

Point your reverse proxy at `127.0.0.1:7012`, open your address and create the first account with the setup code. It becomes the admin and can invite other people.

Proxy examples, updates, backups and every setting: **[Self-hosting](docs/SELF_HOSTING.md)**.

No server? You can also use the app without an account. Everything then stays on the phone, without branded products, sync or assistants.

## Android app

Download the APK from the [latest release](https://github.com/MrTheSkream/openLife/releases/latest) and open it. In the app, enter your server's address and a code from **Settings, Devices, Get a code**. Then allow Health Connect in **Settings, Watch and phone**.

On an iPhone or a computer, open your address in the browser and add it to the home screen. Reading steps and sleep needs the Android app. More in **[Android app](docs/ANDROID.md)**.

## Connect an assistant

openLife has its own MCP server, with a proper sign-in. In Claude, open **Settings, Connectors**, add a custom connector and enter:

```
https://your-address/mcp
```

Then just talk: "log 200 g of skyr and a banana", "how did I sleep this week?", "build me a pull day". What it can read and change: **[Assistants](docs/ASSISTANTS.md)**.

## Privacy

Your data stays in the database on your server. The server contacts Open Food Facts when you look up a product, and nothing else on its own; you can turn that off. Details in **[Privacy](PRIVACY.md)**.

## Documentation

| | |
|---|---|
| [Self-hosting](docs/SELF_HOSTING.md) | Install, proxy, settings, updates, backups |
| [Android app](docs/ANDROID.md) | Install, Health Connect, building it yourself |
| [Assistants](docs/ASSISTANTS.md) | Connecting Claude, and the tools it gets |
| [Architecture](docs/ARCHITECTURE.md) | How the code is organised |
| [What is left to build](docs/PARITE.md) | The full list, in French |
| [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) | |

## Built with

TypeScript everywhere, so a calculation is written once and gives the same result in the app, on the server and for the assistant. React and Vite for the screens, Hono and SQLite on Node 24 for the server, Kotlin and Capacitor for Android.

## Credits

- Foods: **Ciqual 2025**, Anses, CC BY 4.0 ([doi 10.5281/zenodo.17550133](https://doi.org/10.5281/zenodo.17550133)), and [Open Food Facts](https://openfoodfacts.org), ODbL
- Fonts: Bricolage Grotesque and Figtree, OFL. Icons: Lucide, ISC. Barcode reading: zxing-wasm, MIT

## Licence

[GNU AGPL v3.0 or later](LICENSE). Use it, change it, share it. If you offer a changed version to others, share its source too.

openLife gives general guidance, not medical advice.
