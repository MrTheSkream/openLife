# Changelog

What changed for the people using openLife, newest first.

## 0.4.9 (2027-01-02)

- My cupboards, in Food: what you have in the fridge, the freezer and the cupboard. Write or paste a list, or put away the shopping you ticked. The in-app coach and your assistant suggest meals from it, within what is left today, and you can copy the question for any other AI.

## 0.4.8 (2027-01-02)

- Android: walks, runs and rides recorded by the watch now come with their distance, calories and pulse, next to their length. They show on the day page and in Sports and recovery.

## 0.4.7 (2027-01-02)

- A night cut in two counts in full. Getting up for a while and going back to sleep made the app show only the longest part; the average, the nights at goal and the recaps follow, for past nights too.

## 0.4.6 (2027-01-01)

- A new logo: an L with a leaf, on the phone, the watch and the web.

## 0.4.5 (2026-12-31)

New:
- Android: six widgets instead of one. My day (three sizes), Workout (start it, tick sets, follow the rest), Water (a glass more without opening the app), My week, My weight and Shortcuts. Add them from Settings, Phone and watch. Press and hold the icon of the app for its shortcuts.
- Smarter rests: a minute after a warm-up set, a longer one before the next exercise if you want it, and the clock goes on once the rest is over. All in the workout settings.
- Pause a workout. The pause is no part of its length, and ticking a set goes on.
- What you did not finish is offered again for a week: do it, add it to the workout you are in, or let it go.
- The pulse of a workout as a curve, from Health Connect or a strap, with its active calories: counted by the watch, or estimated and shown as such.
- Sets of the week per muscle, done and still planned.
- Plan my meals: the coming weeks on one page, a dish on any date, copy a day, and take a day out of the weekly plan.
- A photo on your recipes.
- Your locker number during the workout, also in the notification and the widget.
- Your own name for an exercise, such as the one on the machine. Search finds both.
- After a long break, records can be counted from a day you choose.

Changed:
- Someone allowed to see your workouts but not your health no longer sees the pulse of your sets.

## 0.4.4 (2026-12-31)

New:
- Your assistant can follow the workout you are doing: tick a set, change a load, swap or add an exercise, start and finish. The phone shows it within seconds, and nothing is lost when both change something at once.
- A goal for each exercise, such as 100 kg on the bench or 10 pull-ups, with how close you are. They are listed under Strength.
- Weeks that differ: two to eight of them take turns in your plan.
- A Bluetooth heart-rate strap in the Android app, without a watch: your pulse during the workout, and the highest one of each set.
- Pull-ups, dips, push-ups and rows under a bar count your own weight in the volume, minus the help of a machine. Totals, recaps and trophies follow, for past workouts too.
- Body fat is read from Health Connect. Open Settings, Health Connect, Review permissions to allow it.
- Webhooks when a finished workout is changed or deleted, with the routine it followed.
- Assistants read your measurements, add blood pressure, gyms and exercise settings, and can show a workout, a routine or a plan before saving it.

Fixed, for assistants:
- A start time such as 18:30 is understood as your own clock. It used to be kept as it came, and the workout went missing from muscle recovery.
- A field openLife does not know is refused, with the right name, instead of being dropped while the answer said "saved".
- The same sets are not logged twice the same day, and a workout cannot be logged in the future.
- Deleting a routine takes it out of the plan. It used to stay there and block later changes to the plan.

## 0.4.3 (2026-12-31)

- A workout can be said, not only written: a microphone on the page “Write or say a workout”, reached by “Say my workout”. Each go adds a line, numbers may be spoken.
- That page understands more: titles such as Warm-up, Workout and Circuit, plates given per side (the bar is added and shown), and “I did 10, 8, 6, 6” under what was planned.
- Watch: when openLife may not read your heart rate, the workout screen says so. Tap the line to allow it; if you had refused for good, it opens the watch settings. Until the first value comes, it shows a dash.

## 0.4.2 (2026-12-30)

- Android: the app has a new technical name, `app.openlife`. Android sees it as another app: install it, sign in, then remove the old one, on the phone and on the watch. Everything on your server stays.

## 0.4.1 (2026-12-30)

- Steps, distance and active calories of the day in progress are right again: the phone's own count is no longer added to the watch's, and a day written as one block is read whole. The last three days correct themselves.
- Water: the day screen says how much to drink, from your weight and the sport of the day, and what is left. It sits just under the tiles. You can still set your own goal.
- The day screen shows the body with the muscles worked that day. Before the workout it shows what is planned, and on a rest day what is still recovering.

## 0.4.0 (2026-12-30)

- A new, detailed character in every animation and on the muscle map, front and back: the muscles an exercise works are lit, the ones that help are lighter. Each exercise page shows the map with their names.
- More than 5,600 exercises instead of 1,458, each with its animation and instructions in French and English: strongman, weightlifting, clubs and maces, suspension, BOSU, jumps and sport drills, stretching, yoga, Pilates and Reformer, rehabilitation, chair and pregnancy exercises.
- Variants are grouped under the exercise they come from, in the list and in search.
- Search understands gym slang, any word order, and puts the usual exercises first. Imports recognise more names.
- The app opens faster: rare exercises load after it has opened, and still work offline.

## 0.3.0 (2026-12-30)

- Watch: found by the phone again, a larger button, your progress round the edge and the next exercise. Holds such as a plank have their own countdown, on the phone too, and a rest says that it is one.
- Food: 13,700 foods instead of 3,400, from the official tables of France, Switzerland, Canada, the United Kingdom and the United States, with household portions. The everyday French foods still come first, and everything can be searched without a network. The app opens as fast as before: the rest of the foods is read at the first search.
- Samsung Health: bring in the whole history from its data export, with steps, sleep, pulse, activities and weight.
- Bringing in a year of health data no longer adds empty days.
- Say a meal aloud: "two eggs, a cup and a half of rice and half a courgette". You check it before it counts. On Android, the voice stays on the phone when it can.
- Numbers in words, spoons, cups, slices, "half a", "a dozen" are understood in French and English, with or without commas.
- Sort foods by protein per 100 kcal, protein, calories or fibre. The choice is remembered, and unknown values come last.
- Vitamins and minerals: where to find each one, for a usual portion, first in what you already eat, without your allergens or what you do not want. One tap to add it or put it on the shopping list. Omega-3 joins the table.
- Send meals and water to Health Connect, if you switch it on. Changes and deletions follow.
- Import your own table of foods, thousands of lines included. The administrator can share a table with everybody on the server.
- Write a whole workout as text, in French or English ("Bench press 3x8 80 kg / Pull-ups 10 8 6 / run 20 min 3.5 km"), check what was understood, and save it as a workout or a routine.
- Pyramid sets: ascending, descending or both, in percent or by a load step, on plates and dumbbells you have. The heaviest set drives the progression and the others follow.
- Kilos or pounds per exercise, for the machine marked in pounds in a gym that counts in kilos. The dumbbells of a gym and the gap between two loads of a machine can be given too.
- Merge a duplicate into another exercise: history, records, routines, notes and favourites follow, and you can undo.
- The year at a glance, with every training day to open, and everything lifted since the first day.
- An optional screen flash at the end of a rest and when a timed exercise changes, three slow flashes at most.

## 0.2.0 (2026-12-30)

**In short**: far more exercises, food, statistics and settings, an AI coach, coaches and gyms, six languages, and an Android app you can use from the lock screen. The app also opens faster.

**Exercises**: 1,458 instead of 202, all animated, with how to set up, do them and what to avoid in French and English. Favourites, your own photo or video, skill ladders.

**Workouts**: 5/3/1 and training-max blocks, clusters, tempo, holds, sets to failure, named bands, timed sessions (circuit, AMRAP, EMOM, Tabata), voice and sounds, one exercise per page, folders, a month calendar, workouts built from the muscle map.

**AI coach**: talk about your training with the AI you choose. It proposes routines you accept or not, comments on a workout and looks at your week. Off until you add a key.

**Progress**: estimated 1RM as a range, key lifts, strength levels at the body weight of the day, balance between muscles and lifts, volume and effort by week, calculators (percentages rounded to your plates, load for an RPE, DOTS, Wilks, IPF GL, BMI, FFMI, body fat). Hours before each muscle is ready again.

**Sports and recovery**: runs, matches, saunas and massages, typed in or sent by the phone, in a month calendar. Sports tire the muscles they use.

**Motivation**: week streak with freezes and excused weeks, levels, monthly challenges, trophies, recaps of the week, month and year, an image to share, and all your notes in one place.

**Form and body**: how you feel and sleep next to how your workouts went, a lighter workout on a rough day, blood pressure, your own measurements, measuring reminders, 2 to 9 photos side by side, a camera with your last photo on top.

**Seasonal themes**: Halloween and Christmas with an advent calendar, off until you turn them on.

**Food**: meal and label photos read by the AI you choose, answers of any AI chat pasted in, a weekly meal plan to tick, several foods at once, what still fits, what usually goes together, drinks with sugar, alcohol and caffeine, products of one country, labels per serving, incomplete products completed. Macros in percent, keto, measured resting burn, a goal per meal, dated targets, a day switched between training and rest. The week's balance, a month of rings, statistics.

**Around it**: day screen in your own order with extra tiles, the day copied as text, quiet hours, a tour and tutorials. Imports from Apple Health, Lose It, FatSecret, Lifesum, FitNotes, the Hevy API and any table, previewed before anything is written and removable later.

**Everywhere**

- Pounds, inches, miles, fluid ounces and kJ everywhere, one by one if you like.
- German, Spanish, Italian and Portuguese.
- Coaches and gyms: you choose what they see, they send you workouts and comment.
- Calendar feed, backup every night on a WebDAV folder, Strava, signed webhooks, limited tokens for your scripts, single sign-on.
- Android: the workout in the notifications, a widget, app lock, a reminder on arriving at the gym, and a Wear OS app.
- Eight colours, a profile picture, ready-made choices of what to show, and an activity log for the admin.

## 0.1.3 (2026-12-30)

- An entry made just before closing the app is never lost.
- The web app works offline from the very first visit.
- After a network cut, changes are sent within seconds instead of up to a minute.
- The food table is now part of the source, so a server built from GitHub starts properly.

## 0.1.2 (2026-12-30)

The first version.

**Food**: 3,400 everyday foods in French and English, branded products and barcodes, meals described in plain words, recipes (typed, pasted or from a link), planning, shopping list, vitamins and minerals, water, supplements, fasting.

**Training**: 202 animated exercises, routines by weekday or in rotation, supersets and circuits, rest timer, five progression rules that say why, records, plates, muscle map.

**Health**: steps, sleep, heart rate, weight and activities from Health Connect, sent every hour. Weight trend, measured daily burn, weekly report, measurements, progress photos.

**Around it**: Android app, offline use and sync, passkeys, invitations, imports with undo, exports, coach link, reminders, and an MCP server for assistants.

**Good to know**
- Checked on Android 16 in an emulator. Watches and phones of each brand share different data with Health Connect, so tell us what is missing on yours.
- Android and browsers only, French and English, metric units. The list of what comes next is in [docs/PARITE.md](docs/PARITE.md).
