# Self-hosting

openLife is one container and one data folder. It runs on small servers: the memory limit in the compose file is 768 MB.

## Install

Follow the commands in the [README](../README.md#install). The image is ready for ordinary servers (amd64) and ARM ones such as a Raspberry Pi 4 or 5 (arm64). `docker compose logs` shows a setup code: the first account needs it, so nobody can take over a fresh server before you.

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
| `AI_LOCAL_NETWORK` | `false` | `true` lets the AI address point inside your network |
| `SESSION_DAYS` | `180` | How long a device stays signed in without being used |
| `SETUP_CODE` | random | Your own code for the first account |
| `ALLOW_PRIVATE_HOSTS` | none | Machines on your own network that webhooks and WebDAV backups may reach, with a comma between them: `nas.lan, 192.168.1.10:5006`. `*` allows all: only if you trust everyone who has an account |
| `OIDC_…` | off | [Single sign-on](#single-sign-on) |
| `BIND`, `HOST_PORT` | `127.0.0.1`, `7012` | Where the container is reachable on the host |
| `DATA` | `./data` | Data folder on the host |
| `RUN_AS` | `1000:1000` | Owner of the data folder |

## AI for photos (optional)

Off until the administrator sets it up in the app: Settings, Artificial intelligence.

- **Anthropic**: a key from platform.claude.com.
- **Compatible**: any service that speaks the OpenAI chat format, with its address and key.
- **Ollama**: a model at home that reads images, for example at `http://192.168.1.10:11434`. Set `AI_LOCAL_NETWORK=true` first: without it, openLife refuses every address inside your network. From Docker, `127.0.0.1` is the container itself, so give the address of the machine.

The key is encrypted in the database with `secret.key`, a file next to it in the data folder. Back both up together; without the file, type the key again. A daily limit per person keeps the bill in check.
## Single sign-on

People can sign in with Authelia, Authentik, Keycloak, Pocket ID or any OpenID Connect provider, next to passwords and passkeys. Register openLife there with the redirect address `https://your-address/api/auth/oidc/callback`, then add to `.env`:

| Name | |
|---|---|
| `OIDC_ISSUER` | Address of the provider, exactly as it names itself |
| `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET` | From the provider. No secret for a public client |
| `OIDC_NAME` | What the button says. Default: `SSO` |
| `OIDC_GROUPS` | Groups allowed in, with a comma between them. Checked at every sign-in |
| `OIDC_GROUPS_CLAIM` | Where the provider lists groups. Default: `groups` |
| `OIDC_SCOPES` | Default: `openid profile`. Some providers want `groups` too |
| `OIDC_SIGNUP` | `on` lets anyone the provider accepts create an account. Not needed with `OIDC_GROUPS`. Never use it with a public provider |

An account that already exists is linked by its owner, in **Settings, Devices**: the same name is never enough. The very first account is still made with the setup code. In the Android app, the button opens the browser and shows a code to type.

## Roles and activity log

**Settings, Administration** gives the coach role, groups coaches in gyms, and shows sign-ins and changes of access over the last 6 months. It never shows what people record. See [Coaches and gyms](INTEGRATIONS.md#coaches-and-gyms).

## Update

```bash
docker compose pull && docker compose up -d
```

The database updates itself on start. Make a backup first. To stay on a version, set `IMAGE=ghcr.io/mrtheskream/openlife:0.4.7` in `.env`.

## Build it yourself

```bash
git clone https://github.com/MrTheSkream/openLife.git && cd openLife
cp .env.example .env && mkdir data
echo "RUN_AS=$(id -u):$(id -g)" >> .env
docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build
```

## Back up and restore

`scripts/backup.sh` (from a copy of this repository) writes a consistent copy of the database and the photos to `~/backups/openlife` (`OL_BACKUPS` changes it) and keeps the last 30. Run it every night with cron or a systemd timer, and copy the files to another machine.

The archive leaves out `platform.key`, the file that opens the passwords of connected services. Keep a copy of it somewhere else, or enter those passwords again after a restore.

To restore: stop openLife, unpack the archive, put `backup.db` in the data folder as `openlife.db`, remove `openlife.db-wal` and `openlife.db-shm`, put `media` back, and start again.

## The Android app on your own server

Put the APK of a release in `out/` and run `scripts/publish-app.sh <version> <build number>`. Phones then find updates in Settings. The watch app is installed separately, see [Android app](ANDROID.md#wear-os-watch).
