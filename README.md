<p align="center"><img src="assets/banner.png" alt="openLife: food, training, sleep and heart in one app. Free, open source, and on your own server."></p>

<div align="center">

[![Checks](https://github.com/MrTheSkream/openLife/actions/workflows/checks.yml/badge.svg)](https://github.com/MrTheSkream/openLife/actions/workflows/checks.yml)
[![Licence: AGPL-3.0](https://img.shields.io/badge/licence-AGPL--3.0-1f3fd6)](LICENSE)
![Android 8 or newer](https://img.shields.io/badge/Android-8%2B-0b7d70)
![Self-hosted](https://img.shields.io/badge/self--hosted-Docker-6a43d9)

**English** · [Français](README.fr.md)

[Live demo](https://mrtheskream.github.io/openLife/) · [Features](#features) · [Install](#install) · [Android app](#android-app) · [Connect Claude](#connect-an-assistant) · [Docs](#documentation) · [Changelog](CHANGELOG.md)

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

<p align="center"><a href="https://mrtheskream.github.io/openLife/"><img src="assets/demo.gif" width="260" alt="A meal typed in plain words, a workout with a new record, the muscles trained, the weight trend and last night"></a></p>

**[Try it in your browser](https://mrtheskream.github.io/openLife/)**, no account and nothing to install. The data is invented and stays on your device.

## Why openLife

- **The whole day on one line.** Your night, your meals and your workout sit on the same 24 hours, so you see how they fit together.
- **It measures what you really burn.** Formulas guess. openLife compares what you ate with how your weight moved, and tells you how sure it is.
- **It explains its numbers.** Every calorie target and every weight it suggests comes with the reason.
- **Your assistant can use it.** Claude, or any assistant that speaks MCP, can read your data and log the meal you just described.
- **It is yours.** One small container, one database file, a full export at any time.

## Features

### Food
- 13,700 foods in French and English with up to 30 nutrients, from five official tables, all searchable offline. The 3,400 everyday foods of the French table (Ciqual 2025) come first, then Switzerland, Canada, the United Kingdom and the United States for the rest of the world's dishes. Each food says [where its values come from](docs/FOODS.md)
- Branded products and barcode scanner through Open Food Facts, with Nutri-Score, NOVA and allergen warnings
- Type or say a meal in plain words: "two eggs, 150 g of potatoes and half a courgette"
- Your own tables of foods, or one shared with everybody on the server
- Recipes typed, pasted as a list or read from a link, saved meals, lunch boxes for tomorrow
- A day planned from meals you really eat, and the shopping list that goes with it
- Vitamins and minerals, with "data missing" instead of a false alarm, and where to find each one in a usual portion
- A photo of the plate or of a label read by the AI you choose (Anthropic, any OpenAI-compatible service, or Ollama at home), or the answer of any AI chat pasted in. Always checked by you before it counts
- A weekly meal plan you tick off, what still fits today from foods you really eat, what usually goes with it
- Macros in grams per kilo or in percent, keto, a goal per meal, targets that change on a date
- The running week's balance, a month of rings, statistics
- Coffee, beer and other drinks with their sugar, alcohol and caffeine
- Water, supplements and fasting, if you want them

### Training
- Routines by weekday, in weeks that take turns or in rotation, supersets, circuits, warm-ups, drop sets, pyramids, timed work and cardio
- A workout typed or pasted as plain text, read without any AI
- More than 5,600 exercises (gym, home, sport, stretching, yoga, Pilates, rehabilitation), variants grouped under the exercise they come from, each with an animation drawn for openLife and instructions in French and English; favourites, your own photo or video, your own exercises, skill ladders
- Weights filled in from last time, rests that adapt, a pause, records, plate calculator; what you did not finish is offered another day
- Five ways to progress, from simple linear to double progression, and planned lighter weeks
- Sets done with a band or a machine's help never count as unassisted records
- A goal for any exercise, such as 100 kg or 10 pull-ups, and how close you are
- Your live pulse from a Bluetooth heart-rate strap, without a watch
- Pull-ups, dips and push-ups count your own weight in the volume
- The pulse and calories of each workout, and the week's sets per muscle, done and planned
- A muscle map: trained, recovering, neglected
- Timed sessions with a full-screen player: circuit, AMRAP, EMOM, Tabata, intervals
- Strength levels, balance between lifts, volume and effort by week, calculators, recaps to share
- Runs, matches and saunas count too: sports tire the muscles they use
- An AI coach, if you add a key: it proposes routines you accept or not, and comments on your workouts

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/en-train-dark.png"><img src="assets/screenshots/en-train-light.png" width="196" alt="Training: the week, the workout planned today and the routines"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/en-exercise-dark.png"><img src="assets/screenshots/en-exercise-light.png" width="196" alt="An exercise with its animation, records and estimated one-rep max"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/en-muscles-dark.png"><img src="assets/screenshots/en-muscles-light.png" width="196" alt="The muscle map and sets per muscle"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/en-report-dark.png"><img src="assets/screenshots/en-report-light.png" width="196" alt="The weekly report"></picture>
</p>

### Health
- Steps, sleep with its stages, heart rate, resting pulse, HRV, weight, body fat and activities from Health Connect: Samsung Health, Fitbit, Garmin, Withings and others
- Sent every hour, even with the app closed
- Weight trend that ignores a salty meal, measurements, before and after photos

### Everyday
- Works offline and syncs when the network is back
- English, French, German, Spanish, Italian and Portuguese; kilos or pounds, kcal or kJ
- Light and dark, eight colours, four text sizes, and only the parts you want: just training, training and body, or everything
- Passkeys, passwords or a one-time code; several people on one server
- Imports from Samsung Health, Apple Health, Strong, Hevy, FitNotes, MyFitnessPal, Cronometer, Lose It, FatSecret, Lifesum and any CSV, with a preview and undo
- A day screen in your order, quiet hours, a one-minute tour and short tutorials
- A read-only link for a coach or a doctor, which you can turn off

### On Android
- Six widgets that do things: add a glass of water, tick a set, start a workout, see your day, week and weight
- The workout on the lock screen and on a Wear OS watch, app lock, and a reminder on arriving at the gym

### Coaches and gyms
- A coach or a gym joins with a code, and you choose what they see or may change, category by category
- They send you workouts and comment on yours; you can stop at any time

### Connections
- Calendar feed, a backup every night on your WebDAV space, Strava, signed webhooks
- Tokens for your scripts, limited to the categories you pick
- Single sign-on with your own identity provider

### On Android
- The workout in the notifications: tick a set and skip the rest from the lock screen
- Home screen widget, app lock, and a reminder when you arrive at the gym
- Wear OS app with the current set, the rest and your heart rate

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

Your data stays in the database on your server. The server contacts Open Food Facts when you look up a product, which you can turn off, and the services you connect yourself. Nothing else. Details in **[Privacy](PRIVACY.md)**.

## Documentation

| | |
|---|---|
| [Self-hosting](docs/SELF_HOSTING.md) | Install, proxy, settings, updates, backups |
| [Android app](docs/ANDROID.md) | Install, Health Connect, building it yourself |
| [Assistants](docs/ASSISTANTS.md) | Connecting Claude, and the tools it gets |
| [Services, access and coaches](docs/INTEGRATIONS.md) | Calendar, backup, Strava, webhooks, tokens, gyms |
| [Architecture](docs/ARCHITECTURE.md) | How the code is organised |
| [What is left to build](docs/PARITE.md) | The full list, in French |
| [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) | |

## Built with

TypeScript everywhere, so a calculation is written once and gives the same result in the app, on the server and for the assistant. React and Vite for the screens, Hono and SQLite on Node 24 for the server, Kotlin and Capacitor for Android.

## Credits

- Foods: **Ciqual 2025**, Anses, CC BY 4.0 ([doi 10.5281/zenodo.17550133](https://doi.org/10.5281/zenodo.17550133)), and [Open Food Facts](https://openfoodfacts.org), ODbL
- More foods, details in [docs/FOODS.md](docs/FOODS.md): **Canadian Nutrient File 2026**, Health Canada. Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada). **Swiss Food Composition Database 7.1**, Federal Food Safety and Veterinary Office. **CoFID 2021**, Office for Health Improvement and Disparities. Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). **FoodData Central**, U.S. Department of Agriculture, public domain (CC0)
- Caffeine per drink and daily guide: figures from the EFSA opinion on the safety of caffeine, 2015. Other usual values of drinks were entered by us
- Fonts: Bricolage Grotesque and Figtree, OFL. Icons: Lucide, ISC. Barcode reading: zxing-wasm, MIT

## Licence

[GNU AGPL v3.0 or later](LICENSE). Use it, change it, share it. If you offer a changed version to others, share its source too.

openLife gives general guidance, not medical advice.
