# Self-hosting

openLife is one container and one data folder. It runs on small servers: the memory limit in the compose file is 768 MB.

## Install

Follow the four commands in the [README](../README.md#install). `docker compose logs` shows a setup code: the first account needs it, so nobody can take over a fresh server before you.

If the container stops with a permission error on `/data`, set `RUN_AS` in `.env` to the owner of the `data` folder, for example `1001:1001` (`id -u` and `id -g` give yours).

## HTTPS

Passkeys, the camera and the Android app need HTTPS. openLife listens on `127.0.0.1:7012`; put a reverse proxy in front.

**Caddy**

```
openlife.example.com {
    reverse_proxy 127.0.0.1:7012
}
```

**nginx**

```nginx
server {
    listen 443 ssl;
    server_name openlife.example.com;
    client_max_body_size 26m;
    location / {
        proxy_pass http://127.0.0.1:7012;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $remote_addr;
    }
}
```

`TRUST_PROXY=true` makes openLife read the visitor's address from `X-Forwarded-For`. Only use it behind a proxy that sets this header itself.

## Settings

All in `.env`. Restart with `docker compose up -d`.

| Name | Default | |
|---|---|---|
| `PUBLIC_URL` | `http://localhost:7012` | The exact address people type. Sign-in depends on it |
| `REGISTRATION` | `invite` | `closed`, `invite` or `open` |
| `TRUST_PROXY` | `false` | `true` behind a reverse proxy |
| `FOOD_LOOKUP` | on | `off` never contacts Open Food Facts |
| `OFF_USER_AGENT` | `openLife/0.1 (self-hosted)` | How the server introduces itself to Open Food Facts |
| `SESSION_DAYS` | `180` | How long a device stays signed in without being used |
| `SETUP_CODE` | random | Your own code for the first account |
| `BIND`, `HOST_PORT` | `127.0.0.1`, `7012` | Where the container is reachable on the host |
| `DATA` | `./data` | Data folder on the host |
| `RUN_AS` | `1000:1000` | Owner of the data folder |

## Update

```bash
git pull && docker compose up -d --build
```

The database updates itself on start. Make a backup first.

## Back up and restore

`scripts/backup.sh` writes a consistent copy of the database and the photos to `~/backups/openlife` (`OL_BACKUPS` changes it) and keeps the last 30. Run it every night with cron or a systemd timer, and copy the files to another machine.

To restore: stop openLife, unpack the archive, put `backup.db` in the data folder as `openlife.db`, remove `openlife.db-wal` and `openlife.db-shm`, put `media` back, and start again.

## The Android app on your own server

Put the APK of a release in `out/` and run `scripts/publish-app.sh <version> <build number>`. Phones then find updates in Settings.
