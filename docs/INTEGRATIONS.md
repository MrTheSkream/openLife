# Services, access and coaches

Everything here is off until you set it up, in **Settings, Services and access**. Passwords and keys of other services are encrypted in the database with a key kept in its own file, `platform.key`, in the data folder. They are never shown again.

An address you type must be public and use HTTPS on port 443. To reach a machine on your own network, the person running the server lists it in `ALLOW_PRIVATE_HOSTS` (see [Self-hosting](SELF_HOSTING.md#settings)).

## Calendar

**Create the address** gives a secret link ending in `.ics`, with the workouts done over a year and those planned for two months. Add it in your calendar app as a calendar "from a web address". Anyone who has the link can read it: make a new one and the old one stops.

## Backup every night

A WebDAV folder receives `openlife-<date>.json.gz` and your photos around three in the morning, your time. The last 30 are kept. With Nextcloud, the address is under Files, Settings, WebDAV; add a folder name at the end, and make an app password for openLife.

**Restore** first shows what is in the file. It then puts back everything in it, after a copy of the current state. What you added since stays.

This is your own data only. The person running the server should still keep [a copy of the whole server](SELF_HOSTING.md#back-up-and-restore).

## Strava

Finished workouts go to Strava as activities, with your own Strava app, so nobody shares a quota or a key with you:

1. On [strava.com/settings/api](https://www.strava.com/settings/api), create an app. Its *Authorization Callback Domain* is your openLife host name, without `https://`.
2. Enter the client ID and the secret in openLife, then connect.

## Webhooks

openLife sends a `POST` to your address when a workout is done (`workout`), a record is beaten (`record`) or you weigh in (`weighin`). Imports and days older than two days say nothing. Two more events follow what happens to a finished workout, whatever its day: `workoutChanged` sends it again in full, `workoutDeleted` sends its `id`, `name` and `date`. More than twenty workouts rewritten at once, by a merge or a restore, say nothing. Weights are in kg; `volumeKg` counts your body weight on pull-ups, dips and push-ups. `routineId` and `routine` say which routine it followed.

```json
{ "id": "mj8…", "event": "workout", "at": "2026-12-30T18:42:10.000Z",
  "data": { "id": "mj7…", "name": "Push", "date": "2026-12-30", "sets": 16, "volumeKg": 5240, "records": 1, "exercises": [ … ] } }
```

Answer with any 2xx code. Otherwise it is tried again seven times over about a day and a half, with the same `id`. The page shows the last deliveries, the reason when they fail, and has a test button.

**Check the signature.** `X-OpenLife-Signature: t=<seconds>,v1=<hex>` holds the HMAC-SHA256 of `<t>.<body>` with the key shown when you added the address:

```js
const [, t, v1] = req.headers['x-openlife-signature'].match(/^t=(\d+),v1=([0-9a-f]{64})$/)
const good = createHmac('sha256', key).update(`${t}.${rawBody}`).digest('hex')
if (!timingSafeEqual(Buffer.from(v1), Buffer.from(good)) || Date.now() / 1000 - t > 300) return res.status(401).end()
```

## Access for your programs

A token opens only the categories you pick, for reading or also for changing: food, training, body, health, profile. It cannot sign in, make other tokens, or reach accounts, coaches and services. Send it as `Authorization: Bearer olp_…`.

| | |
|---|---|
| `GET /api/records/<kind>?from=&to=&limit=` | Records of one kind, oldest first |
| `GET`, `PUT`, `DELETE /api/records/<kind>/<id>` | One record; `PUT` replaces it |
| `POST /api/records/<kind>` | Adds one |
| `GET /api/export` | Everything the token may read |
| `/mcp` | The [assistant tools](ASSISTANTS.md) the token allows |

| Category | Kinds |
|---|---|
| food | `diary`, `food`, `recipe`, `water`, `supplement`, `intake`, `fast`, `shopping`, `pantry` |
| train | `workout`, `routine`, `plan`, `exercise`, `exercisePref`, `gym`, `comment` |
| body | `weight`, `measurement`, `photo`, `checkin` |
| health | `health`, `dayNote` |
| profile | `profile`, `avatar` |

```bash
curl -H "Authorization: Bearer $TOKEN" "https://your-address/api/records/weight?from=2026-12-01"
curl -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"date":"2026-12-30","ml":330}' https://your-address/api/records/water
```

The fields of each kind are in [`shared/src/schema.ts`](../shared/src/schema.ts).

## Coaches and gyms

1. The admin gives someone the coach role in **Settings, Administration**, and can group several coaches in a gym.
2. The coach makes a code in **Settings, My members**, for themselves or for their gym.
3. The member enters it in **Settings, My coaches**, sees who it is, and chooses for each category: nothing, see, or see and change.

A coach can send a workout, set the week, change targets, plan food and send recipes, when the member allowed it, and comment on a workout. Weight, measurements, photos, sleep and heart rate can only be read. A coach never edits a finished workout or a meal that was eaten. The member is told of everything the coach does.

Rights are checked at every request. A change, the end of the sharing, the loss of the role or leaving a gym count at once. Getting the role back does not bring old members back.
