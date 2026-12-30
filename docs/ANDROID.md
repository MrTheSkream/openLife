# Android app

Android 8 or newer. Health Connect is part of Android 14 and newer, and an app from Google Play before that.

## Install and connect

1. Download the APK from the [latest release](https://github.com/MrTheSkream/openlife/releases/latest), open it and allow the installation.
2. On a browser already signed in to your server: **Settings, Devices, Get a code**.
3. In the app, enter the address and the code. It works once, for 10 minutes.

`SHA256SUMS` in each release lets you check the file.

## Steps, sleep and heart rate

1. Let your watch app share with Health Connect. In Samsung Health: Settings, Health Connect. Fitbit, Garmin and Withings have a similar setting.
2. In openLife: **Settings, Watch and phone, Allow**.
3. Allow access in the background too, so days arrive with the app closed.

**Something is missing?** openLife can only read what the other app shares. Open Health Connect, look at Data and access, and see whether the data is there. Some watch apps do not share resting heart rate or HRV.

**Weigh-ins twice?** The same weight within ten minutes is kept once, even when two apps pass it on.

## Build it yourself

Everything happens in Docker. You need a signing key of your own, in `~/.config/openlife/release.jks` with its password in `keystore.pass`, under the alias `openlife`.

```bash
docker build -t openlife-android -f docker/android.Dockerfile docker
scripts/apk.sh 0.1.2 4        # version, build number
```

Keep the key safe: Android only accepts updates signed with the same one.

`scripts/emulator.sh` runs the Health Connect tests on a throwaway Android phone. It needs KVM and about 11 GB of disk.
