# Android app

Android 8 or newer. Health Connect is part of Android 14 and newer, and an app from Google Play before that.

## Install and connect

1. Download the APK from the [latest release](https://github.com/MrTheSkream/openLife/releases/latest), open it and allow the installation.
2. On a browser already signed in to your server: **Settings, Devices, Get a code**.
3. In the app, enter the address and the code. It works once, for 10 minutes.

`SHA256SUMS` in each release lets you check the file.

## Steps, sleep and heart rate

1. Let your watch app share with Health Connect. In Samsung Health: Settings, Health Connect. Fitbit, Garmin and Withings have a similar setting.
2. In openLife: **Settings, Watch and phone, Allow**.
3. Allow access in the background too, so days arrive with the app closed.

**Something is missing?** openLife can only read what the other app shares. Open Health Connect, look at Data and access, and see whether the data is there. Some watch apps do not share resting heart rate or HRV.

**Weigh-ins twice?** The same weight within ten minutes is kept once, even when two apps pass it on.

## Widgets

**Settings, Phone and watch, Widgets** lists six of them: tap one to place it, then resize it. Water, Workout and Shortcuts act by themselves. A glass added there goes to your server within seconds, or when the network is back; without an account it waits for the app. Numbers are renewed when the app closes and once an hour.

## Heart-rate strap

In **Settings, Phone and watch**, put the strap on and choose **Look for my strap**. Any strap or armband that speaks the standard Bluetooth heart-rate profile works, and so do watches that broadcast their pulse. Android asks for the *Nearby devices* permission only then; openLife declares that it never uses it to work out where you are.

During a workout your pulse shows next to the clock, and each set you tick keeps its highest one, also from the lock screen. The strap is linked for the length of the workout, and by itself again after a drop. Many straps accept one or two apps at a time: close the others if yours is not found.

## Meals and water to Health Connect

Off until you switch it on, in **Settings, Health Connect**. Android then asks for two more permissions, to write nutrition and hydration. The last 7 days go first, then each meal and drink when the app opens or closes. What you correct or delete in openLife follows, for 90 days. Planned meals are not sent. Energy, macros, vitamins and minerals are written when known; Health Connect has no place for alcohol and omega-3. The choice belongs to this phone and this account.

## Saying a meal

The microphone next to the food search uses Android's own speech recogniser, on the phone when your language is installed there. See [Privacy](../PRIVACY.md#your-voice).

## Around the app

All of it is in **Settings, Phone and watch**.

- **During a workout**, a notification shows the current set and counts the rest down. Done, Skip and +15 s work from the lock screen, and with the app closed. The phone rings at the end of the rest.
- **Widget**: press and hold the home screen, Widgets, openLife. Calories, protein, steps and today's workout, refreshed every hour.
- **App lock**: fingerprint, face or the phone's own code. It works without a network, and hides openLife in the list of recent apps.
- **On arriving at the gym**: off until you switch it on. Android then asks for your location, and for "Allow all the time". At the gym, touch **I am here**. The place stays on the phone; the server never gets it. It needs Google Play services.

## Wear OS watch

Wear OS 3 or newer. The watch app shows the current set, ticks it, counts the rest and reads your heart rate. Sets ticked out of reach of the phone are kept on the watch and sent when it is back.

It has the same name and key as the phone app, so both must come from the same build. A release holds `openLife-wear-<version>.apk`. Turn on developer options and wireless debugging on the watch, then:

```bash
adb pair <watch address>:<port>
adb connect <watch address>:<port>
adb install openLife-wear-<version>.apk
```

## Build it yourself

Everything happens in Docker. You need a signing key of your own, in `~/.config/openlife/release.jks` with its password in `keystore.pass`, under the alias `openlife`.

```bash
docker build -t openlife-android -f docker/android.Dockerfile docker
scripts/apk.sh 0.1.2 4        # version, build number: phone and watch, in out/
```

Keep the key safe: Android only accepts updates signed with the same one.

Tests:

| | |
|---|---|
| `./gradlew testDebugUnitTest` in the build container | Notification, widget, arrival, outbox and watch screens, without a device. Drawings land in `build/shots` |
| `scripts/emulator.sh` | Health Connect, live notification and widget on a throwaway Android phone. Needs KVM and about 11 GB of disk |
| `e2e/widgets.mjs` | On that phone: places widgets, adds water, starts a workout and ticks a set from the home screen |
| `e2e/strap.mjs` | On that phone: finds a pretend heart-rate strap, trains with it, also locked |
| `e2e/phone.mjs` | On that phone, signed in: ticks sets from the lock screen, also with the app closed |
| `scripts/weartest.sh` | The watch app on the same phone, or on a Wear OS emulator with `ADB=…` |
