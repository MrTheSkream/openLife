# Privacy

openLife has no company behind it collecting data. It is software you run, or that someone you trust runs for you. There are no ads, no analytics and no tracking.

## What is stored, and where

What you enter and what your phone sends: meals, workouts, weight, measurements, photos, sleep, steps, heart rate, activities, notes and settings. It is kept in the database of the openLife server you connect to, and in a copy on your device so the app works offline. Without an account, it stays on your device only.

**Whoever runs the server can read its database.** Only connect to a server you trust.

## Health Connect

The Android app reads steps, distance, calories, sleep, heart rate, resting heart rate, heart rate variability, weight, body fat and activities, and only what you allow. It sends them to your server to show them next to your meals and workouts. It can write your finished workouts and typed weigh-ins back. If you switch it on, and only then, it also writes your meals (name, time, energy and nutrients) and your water; other apps you allow in Health Connect can then read them. openLife never reads food from Health Connect. Switched off again, a button takes back what was sent. This data is never sold, never used for advertising, and never sent anywhere else. You can withdraw access at any time in Health Connect.

## Heart-rate strap

The Android app talks to a Bluetooth strap only if you look for one, and only during a workout or while its settings page is open. Which strap it is stays on the phone. The highest pulse of each set and the curve of the workout are saved with it. Someone you let see your workouts only sees them if you also opened your health to them.

## Widgets

What a widget shows is kept on the phone and can be read by anybody looking at your home screen. Signing out empties them.

## What leaves the server

| When | What | To |
|---|---|---|
| You search a branded product or scan a barcode | The words or the barcode, not who you are | Open Food Facts |
| You ask for a meal or a label to be read | The photo, without its location, and your note. Not who you are | The AI service the server's owner chose, named on the page before you send. With Ollama it stays at home |
| You import from Hevy with a key | The key, for that reading only | Hevy |
| You import a recipe from a link | A request for that page | That website |
| You switch on browser notifications | The text of the reminder, encrypted | Your browser's push service |
| You connect an assistant | What it asks to read | The company behind the assistant |
| You create a coach link | Four weeks of your data, to whoever has the link | |
| You create a calendar address | Your workouts, to the calendar app that reads it | |
| You switch on the nightly backup | All your data and photos | Your own WebDAV folder |
| You connect Strava | Finished workouts: name, time, sets and weights | Strava |
| You add a webhook | Workouts, their corrections and deletions, records or weigh-ins, as you choose | The address you gave |

The person running the server can turn product lookups off with `FOOD_LOOKUP=off`.

Files you import, Apple Health and tables of foods included, are read on your own device. A table the administrator shares is stored on the server, for everybody on it to search; it holds foods, nothing about people. openLife does not keep the photos it sends to be read.
## Coaches

Nobody sees your data until you enter a coach's code and choose, category by category. Your name and picture go with it. You can change your mind or stop at any time, and it counts at once.

## Your voice

Saying a meal aloud turns speech into text on your device or in the speech service it uses, never on the openLife server, which only gets the words once you log them. No sound is kept.

- **Android app**: the phone's own recogniser, on the phone itself when it can. When your language is not on the phone, openLife asks you first, because the voice then goes to the phone's speech service, usually Google's. The microphone is only asked for the first time you use it.
- **In a browser**: the browser decides. Chrome, Edge and Safari may send the voice to their maker. openLife says so before the first time. In a browser that cannot listen, the button does not show.

## Your location

The Android app can tell when you arrive at the gym, if you switch it on. The place is kept in the app's private files on your phone. It is never sent to the server, and it is erased when you switch this off or sign out.

## Activity log

The person running the server can see who signed in, from which address, and changes of access such as a new device or a new token, for 6 months. Never what you record.

## Your control

Export everything as one file, remove a device or an assistant, turn a coach link off, or delete your account and its data, all in Settings. Backups made by the server's owner may keep deleted data until they are replaced.
