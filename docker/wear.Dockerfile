# Test bench only: a headless Wear OS 6 watch. Run scripts/weartest.sh with ADB="docker exec <container> adb".
FROM openlife-android
RUN apt-get update && apt-get install -y --no-install-recommends libpulse0 libnss3 libx11-6 libxcomposite1 libxcursor1 libxi6 libxtst6 libasound2t64 libgl1 libegl1 libxkbfile1 libxdamage1 libxrandr2 libdbus-1-3 && rm -rf /var/lib/apt/lists/*
ENV JAVA_TOOL_OPTIONS=-Djava.net.preferIPv4Stack=true
RUN sdkmanager emulator "system-images;android-36;android-wear-signed;x86_64" >/dev/null
RUN echo no | /opt/android/cmdline-tools/latest/bin/avdmanager create avd -n t -k "system-images;android-36;android-wear-signed;x86_64" -d wearos_large_round
