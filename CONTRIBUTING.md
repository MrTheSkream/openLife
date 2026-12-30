# Contributing

Bug reports, ideas and pull requests are welcome, in English or French.

## Run it

```bash
npm install
SETUP_CODE=DEVDEV1234 npm run dev:server    # API on http://localhost:7012
npm run dev:web                             # app on http://localhost:5199
node scripts/demo.mjs http://localhost:7012 <token>   # eight weeks of invented data
```

You need Node 24. [Architecture](docs/ARCHITECTURE.md) explains where things are.

## Before a pull request

```bash
npm run check && npm test && npm run build
e2e/run.sh /tmp/openlife-e2e     # walks through the app in a real browser, needs Docker
```

- One subject per pull request, and a test for every calculation.
- Every text exists in French and in English: `L('Repas', 'Meals')`. Short, plain words.
- Look at your screen at phone width, in light and dark.
- Numbers must be honest. Something unknown is shown as unknown, an estimate as an estimate.

## What we cannot take

Code, texts, exercise animations or food data copied from another app or website without a free licence. If your change adds data or artwork, say where it comes from and under which licence.

By contributing, you agree that your work is published under the project's licence, AGPL-3.0-or-later.
