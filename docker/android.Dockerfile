FROM eclipse-temurin:21-jdk-noble
RUN apt-get update && apt-get install -y --no-install-recommends unzip curl ca-certificates && rm -rf /var/lib/apt/lists/*
ENV ANDROID_HOME=/opt/android PATH=$PATH:/opt/android/cmdline-tools/latest/bin
RUN mkdir -p $ANDROID_HOME/cmdline-tools && curl -4fsSL -o /tmp/t.zip https://dl.google.com/android/repository/commandlinetools-linux-14742923_latest.zip \
 && unzip -q /tmp/t.zip -d $ANDROID_HOME/cmdline-tools && mv $ANDROID_HOME/cmdline-tools/cmdline-tools $ANDROID_HOME/cmdline-tools/latest && rm /tmp/t.zip
RUN yes | sdkmanager --licenses >/dev/null && sdkmanager "platforms;android-37.0" "build-tools;37.0.0" "build-tools;36.0.0" "platform-tools" >/dev/null
RUN chmod -R a+rwX $ANDROID_HOME
