# Test bench only: a headless Android phone.
FROM openlife-android
RUN apt-get update && apt-get install -y --no-install-recommends libpulse0 libnss3 libx11-6 libxcomposite1 libxcursor1 libxi6 libxtst6 libasound2t64 libgl1 libegl1 libxkbfile1 libxdamage1 libxrandr2 libdbus-1-3 && rm -rf /var/lib/apt/lists/*
RUN sdkmanager emulator "system-images;android-36;google_apis;x86_64" >/dev/null
RUN echo no | /opt/android/cmdline-tools/latest/bin/avdmanager create avd -n t -k "system-images;android-36;google_apis;x86_64" -d pixel_6
