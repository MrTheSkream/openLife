# Assistants

openLife speaks MCP, the protocol assistants use to reach other apps. The address is `https://your-address/mcp`. It has to be reachable from the internet for assistants that run in the cloud.

## Claude

1. On claude.ai, open **Settings, Connectors** and add a custom connector.
2. Name it openLife and enter your address with `/mcp`.
3. Choose Connect, sign in to openLife if asked, and choose Allow.

Then ask in your own words: "log two eggs and a slice of bread for lunch", "what is left for tonight?", "how did my bench move this month?".

## With a limited token

An assistant or a script that cannot sign in by itself can use a token from **Settings, Services and access**, sent as `Authorization: Bearer olp_…`. It only gets the tools for the categories you picked, and the others look empty to it. See [Services, access and coaches](INTEGRATIONS.md#access-for-your-programs).

## What it can do

It acts for your account only. It can read everything in it, and add, change and delete meals, workouts and plans. Remove its access in **Settings, Devices**. What it reads is sent to the company behind the assistant.

Ask to see something before it is saved: workouts, routines and plans have a preview (`dryRun`) that writes nothing. A field openLife does not know is refused with the right name, so an assistant never says it saved something it did not.

**During a workout**, you can say "that was 8 at 60, two in reserve" or "swap the next exercise, the machine is taken". The phone shows the change within a few seconds while openLife is open. If you ticked a set on the phone at the same moment, both are kept.

| Tool | |
|---|---|
| `get_profile` | Goal, body data, targets settings, meal slots, reminders. |
| `update_profile` | Change goal, pace, targets or habits. Send only the fields to change. |
| `get_day` | Everything about one day: food, targets and what is left, water, weight, sleep, steps, heart rate, workouts, plan, note. |
| `get_report` | Averages over a period (7 days by default) plus one line per day. |
| `search_food` | Look up foods per 100 g, in French or English: 13,700 foods of official tables (`source` says which), the person's own foods, the tables the administrator added to this server (`shared`, with the table's name in `from`), and Open Food Facts for brands or a barcode. |
| `log_meal` | Add one or more foods to a meal. Returns the day's new totals. |
| `update_entry` | Correct a food already logged. |
| `log_water` | Add a drink of water. |
| `log_weight` | Add a weigh-in. |
| `get_measurements` | Tape measurements, body fat and your own measurements, with the latest value and the change of each. |
| `log_measurements` | Add tape measurements in cm, body fat in %, or a value for one of your own measurements. |
| `log_blood_pressure` | Add a blood pressure reading. |
| `log_health` | Enter sleep, steps or heart rate by hand when the phone did not send them. |
| `set_day_note` | Note about a day, and how it felt from 1 to 5. |
| `search_exercises` | Find exercises by name, muscle, equipment or type, favourites first. Ids are needed to log workouts or build routines. |
| `get_exercise` | How to set up, do it and what to avoid, in your language, the unit it counts in when it has its own, and its place on a skill ladder. |
| `set_favorite_exercise` | Add an exercise to the favourites, or take it out. |
| `get_skill_ladders` | Skill ladders: rungs reached from the history, and the next one. |
| `save_band` | Name a resistance band and its strength, so that its help or load is counted. |
| `create_exercise` | Add an exercise the catalogue does not have. Search first. |
| `list_workouts` | Past workouts with every set, newest first. |
| `log_workout` | Save a finished workout. The start can be a clock time such as 18:30, your own. The same sets are not saved twice. Mark band or machine help as assisted: those sets never count as unassisted records. |
| `get_live_workout` | The workout running now: what is done, what comes next, and last time's sets. |
| `start_live_workout` | Start a workout, from a routine or free. It opens on the phone. |
| `change_live_workout` | Tick a set, change loads, swap, add or move an exercise, pause, while you train. |
| `finish_live_workout` | End the running workout, or throw it away. |
| `update_workout` | Replace fields of a finished workout. `exercises`, when given, replaces the whole list. |
| `get_exercise_history` | All sessions, bests and estimated 1RM of one exercise. |
| `get_training_plan` | Routines with their next targets and why, the plan, the next 7 days, your gyms, your settings and goals per exercise, and hard sets per muscle over the last 7 days. |
| `save_routine` | Create a routine, or replace one when id is given, pyramids included. Show the person the result first. |
| `save_gym` | Add or change a gym: bars, plates, dumbbells, equipment. |
| `set_exercise_settings` | The unit of a machine, the gap of its stack, a note that stays on the exercise, your own name for it, and your goal. |
| `set_plan` | One week (weekday 0 = Sunday), several weeks that take turns, or a rotation, planned deloads, and changes for single dates (an empty list means rest). Fields left out are kept. |
| `list_recipes` | Saved recipes and meals. |
| `save_recipe` | Create or replace a recipe or a saved meal. Ingredient nutrients are totals for the amount used. |
| `save_food` | Create or replace one of the person's own foods, per 100 g. |
| `get_pantry` | What you have at home, what to eat first, and what you do not eat. |
| `update_pantry` | Add foods at home, change what is left, take out what is finished. |
| `get_shopping_list` | The shopping list. |
| `add_to_shopping_list` | Add items to buy. |
| `check_shopping_item` | Tick or untick an item. |
| `list_supplements` | Supplements, schedule and stock. |
| `save_supplement` | Create or replace a supplement. |
| `log_supplement` | Mark a supplement as taken. |
| `get_progress` | Goals and how close they are, key lifts with their estimated 1RM range and level, total and points, balance, volume and effort by week, week streak, challenges, trophies. |
| `get_recovery` | Hours before each muscle is ready again, today's form, and whether sleep or feelings go with better workouts. |
| `get_recap` | Numbers of a whole week, month or year. |
| `list_activities` | Sports and recovery sessions, typed in or sent by the phone, each once. |
| `log_activity` | Log a run, a match, a ride, or a recovery session such as a sauna. |
| `update_activity` | Correct a sport or recovery session that was typed in. |
| `get_notes` | Every note written anywhere, newest first. |
| `get_blood_pressure` | Blood pressure readings with their European category. Never a diagnosis. |
| `delete_record` | Delete one record for good. Ask the person first. |
