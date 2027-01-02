// Every piece of a person's data is a record { kind, id, data }. The app, the server and the MCP all
// validate against these schemas, and one sync protocol carries them all.
import { z } from 'zod'

export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const id = z.string().min(1).max(80)
const text = (n: number) => z.string().max(n)
const num = (lo: number, hi: number) => z.number().min(lo).max(hi)
const instant = z.string().max(40)

/** Amounts in g unless the key says otherwise: energy in kcal, *Mg in mg, *Ug in µg. */
export const NUTRIENTS = [
  'energy', 'protein', 'carbs', 'fat', 'fiber', 'sugar', 'satFat', 'salt', 'alcohol',
  'calciumMg', 'ironMg', 'magnesiumMg', 'potassiumMg', 'phosphorusMg', 'zincMg', 'copperMg', 'manganeseMg',
  'iodineUg', 'seleniumUg', 'vitAUg', 'vitCMg', 'vitDUg', 'vitEMg', 'vitKUg',
  'vitB1Mg', 'vitB2Mg', 'vitB3Mg', 'vitB5Mg', 'vitB6Mg', 'vitB9Ug', 'vitB12Ug', 'omega3', 'caffeineMg',
] as const
export type Nutrient = typeof NUTRIENTS[number]
export const nutrients = z.partialRecord(z.enum(NUTRIENTS), num(0, 1e6))
export type Nutrients = z.infer<typeof nutrients>

export const food = z.object({
  name: text(200).min(1), brand: text(120).optional(), barcode: text(32).optional(),
  per100: nutrients, liquid: z.boolean().optional(),
  portions: z.array(z.object({ name: text(80), g: num(0.1, 10000) })).max(30).default([]),
  source: text(40).optional(), sourceId: text(80).optional(),
  nutriScore: text(2).optional(), nova: num(1, 4).optional(),
  allergens: z.array(text(40)).max(40).optional(), favorite: z.boolean().optional(),
  /** Values the label did not state and someone completed: shown as approximate. */
  filled: z.array(z.enum(NUTRIENTS)).max(40).optional(),
  /** Name of the table it was imported from. */ from: text(80).optional(),
})
export type Food = z.infer<typeof food>

export const ingredient = z.object({
  foodId: id.optional(), name: text(200), grams: num(0, 50000).optional(), nutrients,
})
export const recipe = z.object({
  name: text(200).min(1), servings: num(0.1, 200), cookedG: num(1, 100000).optional(),
  ingredients: z.array(ingredient).max(100), steps: text(20000).optional(), url: text(500).optional(), /** a photo of the dish */ mediaId: id.optional(),
  /** 'meal' is a saved meal logged as it is; 'recipe' is cooked and shared out. */
  type: z.enum(['recipe', 'meal']).default('recipe'),
})
export type Recipe = z.infer<typeof recipe>

export const diary = z.object({
  date: isoDate, slot: text(40), name: text(200).min(1), nutrients,
  foodId: id.optional(), recipeId: id.optional(), grams: num(0, 50000).optional(),
  qty: num(0, 10000).optional(), portion: text(80).optional(), time: instant.optional(),
  estimated: z.boolean().optional(), planned: z.boolean().optional(), note: text(500).optional(),
  group: id.optional(), importId: id.optional(),
  /** Volume of a drink. Its sugar, alcohol and caffeine are in the nutrients like for any food. */
  ml: num(0, 10000).optional(),
})
export type DiaryEntry = z.infer<typeof diary>

/** A food eaten on the same weekday every week. Ticking it on the day writes a diary entry with the id `planEntryId`. */
export const mealPlan = z.object({
  day: num(0, 6), slot: text(40), name: text(200).min(1), nutrients, foodId: id.optional(), recipeId: id.optional(),
  grams: num(0, 50000).optional(), qty: num(0, 10000).optional(), ml: num(0, 10000).optional(),
})
export type MealPlanItem = z.infer<typeof mealPlan>
/** What one import wrote, so it can be taken back later. `filled` lists the values added to days that already existed. */
export const importLog = z.object({
  at: instant, from: text(40), batch: id, counts: z.record(z.string(), z.number()), ids: z.array(text(140)).max(6000), filled: z.record(isoDate, z.array(text(20)).max(12)).optional(),
})
export type ImportLog = z.infer<typeof importLog>

export const water = z.object({ date: isoDate, ml: num(1, 10000), name: text(80).optional(), time: instant.optional() })
export const weight = z.object({ date: isoDate, kg: num(20, 500), time: instant.optional(), source: text(80).optional(), note: text(300).optional() })
export type Weight = z.infer<typeof weight>

export const MEASURES = ['waist', 'hips', 'chest', 'neck', 'shoulders', 'armL', 'armR', 'forearm', 'thighL', 'thighR', 'calf', 'bodyFat'] as const
export const measurement = z.object({
  date: isoDate, values: z.partialRecord(z.enum(MEASURES), num(0, 400)), note: text(300).optional(),
  /** Values of the person's own measurements, by measureType id. */
  custom: z.record(id, num(-100000, 100000)).optional(),
})
export const measureType = z.object({ name: text(60).min(1), unit: text(12).default('cm') })
export const pressure = z.object({ date: isoDate, time: instant.optional(), sys: num(50, 280), dia: num(30, 180), pulse: num(25, 250).optional(), note: text(300).optional() })
export type Pressure = z.infer<typeof pressure>
/** A run, a match, a sauna… `type` is a key of ACTIVITIES. With `healthId` it corrects or hides one sent by the phone. */
export const activity = z.object({
  date: isoDate, type: text(40).min(1), name: text(120).optional(), start: instant.optional(), min: num(1, 2880), distanceM: num(0, 1e6).optional(),
  effort: z.enum(['easy', 'medium', 'hard']).default('medium'), note: text(1000).optional(), healthId: text(120).optional(), hidden: z.boolean().optional(),
})
export type Activity = z.infer<typeof activity>
/** Days that must not break the week streak. */
export const pause = z.object({ from: isoDate, to: isoDate, why: z.enum(['sick', 'travel', 'other']).default('other'), note: text(300).optional() })
export type Pause = z.infer<typeof pause>
/** The person's own target for one month; 0 hides that challenge. */
export const challenge = z.object({ month: z.string().regex(/^\d{4}-\d{2}$/), what: text(20), target: num(0, 1e8) })
export type Challenge = z.infer<typeof challenge>

export const EQUIPMENT = ['barbell', 'dumbbell', 'kettlebell', 'machine', 'cable', 'smith', 'bodyweight', 'band', 'bench', 'pullupBar', 'dipBars', 'ezBar', 'trapBar', 'ball', 'plate', 'rings', 'cardio', 'other', 'landmine', 'straps', 'sandbag', 'sled', 'roller', 'reformer', 'bosu', 'club', 'bag'] as const
export const MUSCLES = ['chest', 'frontDelts', 'sideDelts', 'rearDelts', 'triceps', 'biceps', 'forearms', 'lats', 'upperBack', 'traps', 'lowerBack', 'abs', 'obliques', 'glutes', 'quads', 'hamstrings', 'adductors', 'abductors', 'calves', 'hipFlexors', 'neck', 'cardio'] as const
export type Muscle = typeof MUSCLES[number]
export const MEASURE_BY = ['weightReps', 'reps', 'time', 'distanceTime'] as const
export const exercise = z.object({
  name: text(120).min(1), primary: z.array(z.enum(MUSCLES)).max(6), secondary: z.array(z.enum(MUSCLES)).max(12).default([]),
  equipment: z.array(z.enum(EQUIPMENT)).max(6), measure: z.enum(MEASURE_BY), perSide: z.boolean().optional(),
  anim: text(40).optional(), notes: text(3000).optional(), mediaId: id.optional(),
  /** the exercise of the catalogue this one was copied from */ baseId: id.optional(), /** gear with the person's own names, see gym.ownEquipment */ ownEquipment: z.array(text(60)).max(6).optional(),
})
export type Exercise = z.infer<typeof exercise>

/** What a person adds to any exercise, built in or their own; the id is the exercise's. */
export const exercisePref = z.object({ favorite: z.boolean().optional(), mediaId: id.optional(), mediaType: text(40).optional(), note: text(3000).optional(), /** What the person calls it, as written on the machine. */ alias: text(80).optional(),
  /** This exercise counts in kilos or in pounds, whatever the person's own unit: a machine marked in pounds in a gym in kilos. */ unit: z.enum(['kg', 'lb']).optional(),
  /** Gap between two loads of this machine, when its stack is known. */ stackKg: num(0.05, 100).optional(),
  /** Exercises merged into this one. A phone that was offline can still send workouts under the old id. */ merged: z.array(id).max(100).optional(),
  /** What the person aims for: a load for so many reps, reps, or a time held. */ goal: z.object({ kg: num(0, 2000).optional(), reps: num(1, 1000).optional(), sec: num(1, 86400).optional(), by: isoDate.optional(), set: isoDate.optional() }).optional() })
export type ExercisePref = z.infer<typeof exercisePref>

export const SET_TYPES = ['work', 'warmup', 'drop', 'restpause', 'backoff', 'cluster'] as const
/** Colours for a set or a resistance band. */
export const TAGS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'black', 'grey'] as const
export type Tag = typeof TAGS[number]
export const band = z.object({ name: text(60).min(1), color: z.enum(TAGS), kg: num(0, 300).optional().describe('Resistance in kg when known') })
export type Band = z.infer<typeof band>
const setExtras = {
  color: z.enum(TAGS).optional().describe('Colour tag'), failure: z.boolean().optional().describe('Taken to the limit'),
  pct: num(1, 150).optional().describe('Load in %: of the heaviest work set for a backoff set or a pyramid step, of the set before for a drop set'),
  ramp: z.boolean().optional().describe('A lighter step of a pyramid, on a work set. Its load follows the heaviest work set through pct or underKg, and progression only judges the heaviest'),
  underKg: num(0, 1000).optional().describe('Pyramid step: kg below the heaviest work set'),
  restSec: num(0, 3600).optional().describe('Rest after this very set'),
  parts: z.array(num(0, 100)).max(30).optional().describe('Cluster: reps of each mini-set, reps is their sum'), miniRestSec: num(0, 300).optional().describe('Cluster: pause between mini-sets'),
  /** A copy of the band, so that history stays true when the band is changed or deleted. */
  band: z.object({ id, name: text(60), color: z.enum(TAGS), kg: num(0, 300).optional() }).optional().describe('Resistance band used'),
}
export const doneSet = z.object({
  type: z.enum(SET_TYPES).default('work'),
  reps: num(0, 1000).optional(), repsRight: num(0, 1000).optional(), kg: num(0, 2000).optional(), sec: num(0, 86400).optional(),
  distanceM: num(0, 1e6).optional(), rir: num(0, 10).optional(),
  /** Help from a band or a machine: the set never counts as an unassisted record. */
  assisted: z.boolean().optional(), done: z.boolean().default(true), at: instant.optional(), hr: num(20, 260).optional(),
  ...setExtras, mini: num(0, 30).optional(),
})
export type DoneSet = z.infer<typeof doneSet>
/** Where a set-by-set cycle stood: written with the session, so the next one is read from it and nothing can drift. */
export const cycle = z.object({ rule: z.enum(['531', 'block']), week: num(1, 60), tmKg: num(0, 2000), fromKg: num(0, 2000).optional() })
export type Cycle = z.infer<typeof cycle>
export const TIMED = ['circuit', 'amrap', 'emom', 'intervals', 'runwalk'] as const
export const timed = z.object({
  mode: z.enum(TIMED), rounds: num(0, 200).default(3), workSec: num(5, 14400).optional().describe('Time per station; left out, a circuit follows each station\'s own reps or seconds'),
  restSec: num(0, 3600).default(0).describe('Between stations; the walk in run/walk'), roundRestSec: num(0, 3600).default(0),
  everySec: num(10, 3600).optional().describe('EMOM: a station starts every so many seconds'), totalSec: num(30, 14400).optional().describe('AMRAP: time cap'),
  prepSec: num(0, 120).default(10), warmupSec: num(0, 7200).optional().describe('Run/walk: walk first'), cooldownSec: num(0, 7200).optional(),
})
export type Timed = z.infer<typeof timed>
/** The timed player is a position and the instant it began: reload, lock or lose the network, it stays right. */
export const player = timed.extend({
  i: num(0, 20000), since: instant, begun: instant, paused: instant.optional(),
  got: z.record(z.string().max(6), z.object({ reps: num(0, 1000).optional(), sec: num(0, 14400).optional(), skip: z.boolean().optional() })).default({}),
})
export type Player = z.infer<typeof player>
/** One change to the running workout. `ex` is the place of the exercise, from 1; `exerciseId` settles it when the list moved since. */
const at = { ex: num(1, 60).optional().describe('Place of the exercise in the workout, from 1'), exerciseId: id.optional() }, setNo = num(1, 100).describe('Set number, from 1')
const setValues = { reps: num(0, 1000).optional(), repsRight: num(0, 1000).optional(), kg: num(0, 2000).optional(), sec: num(0, 86400).optional(), distanceM: num(0, 1e6).optional(), rir: num(0, 10).optional() }
export const liveAct = z.discriminatedUnion('type', [
  z.object({ type: z.literal('done'), ...at, set: setNo, ...setValues, undo: z.boolean().optional().describe('Untick it instead') }).describe('Tick a set, with what was really done when it differs'),
  z.object({ type: z.literal('set'), ...at, set: setNo.optional().describe('Set number, from 1; left out, every set not done yet'), ...setValues }).describe('Change sets without ticking them'),
  z.object({ type: z.literal('addSet'), ...at, ...setValues }).describe('Add a set at the end, like the last one unless told otherwise'),
  z.object({ type: z.literal('removeSet'), ...at, set: setNo }),
  z.object({ type: z.literal('replace'), ...at, by: id, name: text(120).optional(), sets: z.array(doneSet).max(100).optional() }).describe('Another exercise instead; sets already done stay under the old one'),
  z.object({ type: z.literal('add'), exerciseId: id, name: text(120).optional(), before: num(1, 60).optional().describe('Place it takes, from 1; left out, last'), sets: z.array(doneSet).max(100).optional() }),
  z.object({ type: z.literal('remove'), ...at }),
  z.object({ type: z.literal('move'), ...at, to: num(1, 60).describe('New place, from 1') }),
  z.object({ type: z.literal('note'), ...at, text: text(500) }).describe('Note on an exercise, or on the whole workout when no exercise is given'),
  z.object({ type: z.literal('pause'), on: z.boolean() }).describe('Pause the whole workout, or go on with it'),
  z.object({ type: z.literal('rest'), ...at, sec: num(0, 3600) }).describe('Rest after the sets of an exercise'),
])
export type LiveAct = z.infer<typeof liveAct>
export const workout = z.object({
  date: isoDate, name: text(120).min(1), start: instant.optional(), end: instant.optional(), durationSec: num(0, 172800).optional(),
  routineId: id.optional(), notes: text(3000).optional(), gymId: id.optional(), active: z.boolean().optional(), importId: id.optional(),
  exercises: z.array(z.object({
    exerciseId: id, name: text(120), note: text(500).optional(), group: text(20).optional(),
    restSec: num(0, 3600).optional(), sets: z.array(doneSet).max(100),
    groupRestSec: num(0, 3600).optional(), tempo: text(20).optional(), repHoldSec: num(0, 120).optional(), cycle: cycle.optional(),
    /** The exercise of the routine this one stands in for. */
    planned: id.optional(),
    /** Kilos of the body lifted on each rep, at the weight of that day (bodyload.ts). */
    bodyKg: num(0, 500).optional(),
  })).max(60),
  /** A lighter session: progression reads past it. */
  light: z.boolean().optional(), autoEnded: z.boolean().optional(), seenAt: instant.optional(), timer: player.optional(),
  /** Paused since, and seconds of the pauses already over: they are no part of the length. */
  pausedAt: instant.optional(), pausedSec: num(0, 172800).optional(),
  /** Pulse from start to end, as [seconds from the start, beats a minute], and the active calories a watch counted. */
  heart: z.object({ avg: num(20, 260), max: num(20, 260), line: z.array(z.tuple([num(0, 172800), num(20, 260)])).max(400) }).optional(), kcal: num(0, 20000).optional(),
  /** What was planned and not done when it ended, to pick up another day. */
  left: z.array(z.object({ exerciseId: id, name: text(120), restSec: num(0, 3600).optional(), group: text(20).optional(), planned: id.optional(), sets: z.array(doneSet).min(1).max(100) })).max(60).optional(),
  locker: text(16).optional(),
  /** Changes an assistant asked for while the workout runs, so that a phone that had not heard of them yet does not undo them (live-edit.ts). */
  asked: z.array(z.object({ id: text(40), at: instant, do: liveAct })).max(60).optional(),
})
export type Workout = z.infer<typeof workout>

export const RULES = ['none', 'linear', 'double', 'steady', 'triple', 'greyskull', '531', 'block', 'time'] as const
export const targetSet = z.object({
  type: z.enum(SET_TYPES).default('work'), reps: num(0, 1000).optional(), repsMax: num(0, 1000).optional(),
  kg: num(0, 2000).optional(), sec: num(0, 86400).optional(), distanceM: num(0, 1e6).optional(),
  assisted: z.boolean().optional(), ...setExtras,
})
export type TargetSet = z.infer<typeof targetSet>
export const routineItem = z.object({
  exerciseId: id, sets: z.array(targetSet).min(1).max(50), restSec: num(0, 3600).default(90),
  group: text(20).optional(), note: text(500).optional(), backupId: id.optional(),
  groupRestSec: num(0, 3600).optional().describe('Short rest before the next exercise of the same group'),
  tempo: text(20).optional().describe('Down-pause-up-pause, such as 3-1-1-0'), repHoldSec: num(0, 120).optional().describe('Seconds held on every rep'),
  failure: z.enum(['none', 'last', 'all', 'chosen']).optional().describe('Which work sets go to the limit; chosen reads failure on each set'),
  progression: z.object({
    rule: z.enum(RULES), stepKg: num(0, 50).optional(), stepSec: num(0, 600).optional(), maxSets: num(1, 20).optional(),
    stallsBeforeDeload: num(1, 10).optional(), deloadPct: num(1, 50).optional(),
    tmKg: num(0, 2000).optional().describe('Training max for 531 and block; left out, it is worked out from the history'), tmPct: num(50, 100).optional().describe('Training max in % of the estimated 1RM, 90 by default'),
    accWeeks: num(1, 8).optional(), intWeeks: num(1, 8).optional(), lightWeek: z.boolean().optional().describe('End the cycle with a lighter week, on by default'),
  }).optional(),
})
export type RoutineItem = z.infer<typeof routineItem>
export const routine = z.object({
  name: text(120).min(1), items: z.array(routineItem).max(60), color: text(20).optional(), notes: text(3000).optional(), archived: z.boolean().optional(),
  /** The coach who sent it. */ from: text(80).optional(),
  folder: text(60).optional(), timed: timed.optional().describe('Makes it a timed session; the items are the stations, one set each'),
})
export type Routine = z.infer<typeof routine>

export const weekPlan = z.partialRecord(z.enum(['0', '1', '2', '3', '4', '5', '6']), z.array(id).max(5))
export const plan = z.object({
  mode: z.enum(['week', 'rotation']), week: weekPlan.default({}),
  rotation: z.array(id).max(20).default([]), overrides: z.record(isoDate, z.array(id).max(5)).default({}),
  deloadEveryWeeks: num(0, 52).optional(), deloadStart: isoDate.optional(),
  /** Mondays of weeks made lighter by hand, and until when the suggestion stays quiet. */
  lightWeeks: z.array(isoDate).max(200).optional(), lightSnooze: isoDate.optional(),
  /** First day of the current week plan, and the plans before it with their last day: the calendar keeps the past as it was. */
  since: isoDate.optional(), before: z.array(z.object({ until: isoDate, week: z.record(z.string().max(1), z.array(id).max(5)), weeks: z.array(weekPlan).max(7).optional(), weeksFrom: isoDate.optional() })).max(60).optional(),
  /** Weeks that differ: `week` is the first, these follow, then it starts again. `weeksFrom` is a day of the first one. */
  weeks: z.array(weekPlan).max(7).optional(), weeksFrom: isoDate.optional(),
})
export type Plan = z.infer<typeof plan>

export const gym = z.object({
  name: text(80).min(1), barKg: num(0, 60).default(20), ezBarKg: num(0, 40).default(10), trapBarKg: num(0, 60).default(25), smithKg: num(0, 60).default(15),
  plates: z.array(z.object({ kg: num(0.1, 100), pairs: num(1, 50) })).max(30).default([]),
  /** Machines of this place count for this place only; and per exercise, its own answer and a pinned note. */
  ownMachines: z.boolean().optional(), exercises: z.record(id, z.object({ own: z.boolean().optional(), note: text(500).optional() })).optional(),
  dumbbells: z.array(num(0.5, 200)).max(100).default([]), equipment: z.array(z.enum(EQUIPMENT)).optional(), ownEquipment: z.array(text(60)).max(40).optional(), current: z.boolean().optional(),
})
export type Gym = z.infer<typeof gym>

export const supplement = z.object({
  name: text(120).min(1), dose: text(80).optional(), nutrients: nutrients.default({}), days: z.array(num(0, 6)).max(7).optional(),
  times: z.array(z.string().regex(/^\d{2}:\d{2}$/)).max(8).default([]), stock: num(0, 100000).optional(), paused: z.boolean().optional(),
})
export type Supplement = z.infer<typeof supplement>
export const intake = z.object({ supplementId: id, date: isoDate, time: text(5).optional(), at: instant.optional() })

export const dayNote = z.object({ text: text(2000).optional(), sleepFeel: num(1, 5).optional(), energy: num(1, 5).optional(), soreness: num(1, 5).optional(), stress: num(1, 5).optional() })
export type DayNote = z.infer<typeof dayNote>
export const fast = z.object({ start: instant, end: instant.optional(), goalH: num(1, 168) })
export const shopping = z.object({ name: text(200).min(1), amount: text(80).optional(), checked: z.boolean().optional(), fromPlan: z.boolean().optional() })
/** What is at home to cook with. The amount is free text: what people write on a list. */
export const PLACES = ['fridge', 'freezer', 'cupboard'] as const
export const pantry = z.object({ name: text(200).min(1), amount: text(80).optional(), place: z.enum(PLACES).default('cupboard'), /** to be eaten first */ soon: z.boolean().optional() })
export type Pantry = z.infer<typeof pantry>
export const photo = z.object({ date: isoDate, mediaId: id, view: z.enum(['front', 'side', 'back']).optional(), note: text(300).optional() })

export const sleepSession = z.object({
  id: text(120), start: instant, end: instant, inBedMin: num(0, 2880).optional(), asleepMin: num(0, 2880).optional(),
  stages: z.partialRecord(z.enum(['deep', 'rem', 'light', 'asleep', 'awake', 'unknown']), num(0, 2880)).optional(), source: text(120).optional(),
})
export const healthDay = z.object({
  steps: num(0, 300000).optional(), distanceM: num(0, 1e6).optional(), activeKcal: num(0, 20000).optional(), totalKcal: num(0, 30000).optional(),
  heart: z.object({ min: num(15, 260).optional(), avg: num(15, 260), max: num(15, 260).optional() }).optional(),
  restingHr: num(15, 200).optional(), hrvMs: num(0, 500).optional(), sleep: z.array(sleepSession).max(12).optional(),
  activities: z.array(z.object({ id: text(120), start: instant, end: instant, type: z.number(), title: text(200).optional(), source: text(120).optional(), distanceM: num(0, 1e6).optional(), kcal: num(0, 20000).optional(), hrAvg: num(15, 260).optional(), hrMax: num(15, 260).optional() })).max(60).optional(),
  manual: z.boolean().optional(),
})
export type HealthDay = z.infer<typeof healthDay>
export const healthIngest = z.object({
  timeZone: text(64).optional(),
  days: z.array(healthDay.omit({ manual: true }).extend({
    date: isoDate,
    weights: z.array(z.object({ id: text(120), time: instant, kg: num(20, 500), source: text(120).optional() })).max(100).optional(),
    fats: z.array(z.object({ id: text(120), time: instant, pct: num(1, 80), source: text(120).optional() })).max(100).optional(),
  })).max(400),
})

/** A talk with the coach. `state` says what became of each proposal: taken, declined, or still open. */
export const chat = z.object({
  title: text(120), at: instant, kind: z.enum(['chat', 'review', 'workout']).default('chat'), unread: z.boolean().optional(),
  messages: z.array(z.object({ role: z.enum(['me', 'coach']), text: text(20000), at: instant, proposals: z.array(z.unknown()).max(12).optional(), state: z.array(z.enum(['open', 'taken', 'declined'])).max(12).optional(), dropped: num(0, 100).optional() })).max(200),
})
export type Chat = z.infer<typeof chat>
export const checkin = z.object({
  date: isoDate, expenditure: num(500, 10000), measured: num(500, 10000).optional(), confidence: num(0, 1), trendKg: num(20, 500),
  ratePerWeek: z.number(), intake: num(0, 20000).optional(), target: num(500, 10000), note: text(1000).optional(),
})

export const profile = z.object({
  name: text(80).default(''), sex: z.enum(['male', 'female', 'other']).default('other'), birthYear: num(1900, 2100).optional(), heightCm: num(90, 260).optional(),
  lang: z.enum(['fr', 'en', 'de', 'es', 'it', 'pt']).optional(), timeZone: text(64).optional(), dayStartH: num(0, 6).default(0), weekStart: z.union([z.literal(0), z.literal(1)]).default(1),
  units: z.enum(['metric', 'imperial']).default('metric'), energyUnit: z.enum(['kcal', 'kJ']).default('kcal'),
  /** Set only when one unit differs from the chosen system: pounds with centimetres, for example. */
  weightUnit: z.enum(['kg', 'lb']).optional(), lengthUnit: z.enum(['cm', 'in']).optional(), distanceUnit: z.enum(['km', 'mi']).optional(), volumeUnit: z.enum(['ml', 'fl oz']).optional(),
  activity: z.enum(['sedentary', 'light', 'moderate', 'high']).default('light'),
  goal: z.enum(['lose', 'maintain', 'gain']).default('maintain'), goalKg: num(20, 500).optional(), paceKgWeek: num(0, 2).optional(), pacePctWeek: num(0, 2).optional(), softLanding: z.boolean().default(true),
  /** Expenditure the person or a check-in settled on; the formula is used until then. */
  expenditure: num(500, 10000).optional(), kcalOverride: num(500, 10000).optional(),
  proteinPerKg: num(0, 5).default(1.8), proteinG: num(0, 600).optional(), proteinMinG: num(0, 600).optional(), fatPerKg: num(0, 3).default(0.8), fatG: num(0, 400).optional(), carbsG: num(0, 1500).optional(),
  weekdayAdjust: z.partialRecord(z.enum(['0', '1', '2', '3', '4', '5', '6']), num(-2000, 2000)).default({}), trainingDayKcal: num(0, 1000).default(0),
  meals: z.array(z.object({ id: text(40), name: text(60), share: num(0, 100).optional(), proteinG: num(0, 300).optional() })).max(10).optional(),
  waterGoalMl: num(0, 10000).default(2000), stepsGoal: num(0, 100000).default(8000), sleepGoalMin: num(0, 1000).default(450),
  nutrientTargets: nutrients.default({}), allergens: z.array(text(40)).default([]), /** Families of food never suggested: meat, fish, eggs, dairy. */ avoid: z.array(text(40)).max(20).optional(), /** What they never eat and how they cook, in their own words. */ kitchen: text(500).optional(), effort: z.enum(['off', 'rir', 'rpe']).default('off'),
  oneRm: z.enum(['epley', 'brzycki', 'lombardi']).default('epley'), modules: z.record(z.string(), z.boolean()).default({}), cards: z.array(text(40)).optional(),
  reminders: z.record(z.string(), z.object({ on: z.boolean(), time: text(5).optional(), days: z.array(num(0, 6)).optional(), everyDays: num(1, 365).optional() })).default({}),
  onboarded: z.boolean().optional(),
  /** Key lifts first, workouts a week that keep the streak (sports count too when asked), seasonal look, advent doors opened by year. */
  pins: z.array(id).max(12).optional(), weekGoal: num(1, 14).optional(), weekSports: z.boolean().optional(),
  season: z.enum(['auto', 'halloween', 'christmas']).optional(), advent: z.record(z.string(), z.array(num(1, 24)).max(24)).optional(),
  /** Macros as a share of the calories; comes before grams per kilo. */
  macroPct: z.object({ protein: num(0, 100), carbs: num(0, 100), fat: num(0, 100) }).optional(),
  /** Keto: carbs stay at this amount and fat takes the rest. */
  ketoCarbsG: num(5, 100).optional(),
  /** Resting burn measured in a lab or by a device, instead of the formula. */
  restingKcal: num(500, 5000).optional(),
  /** Targets that apply from a date, and until another one when it is given. */
  datedTargets: z.array(z.object({ from: isoDate, to: isoDate.optional(), name: text(60).optional(), hold: z.boolean().optional(), kcal: num(500, 10000).optional(), protein: num(0, 600).optional(), carbs: num(0, 1500).optional(), fat: num(0, 400).optional() })).max(40).optional(),
  /** Days that do not follow the weekly meal plan. */ planOff: z.array(isoDate).max(200).optional(),
  /** Records count from this day on; everything before stays in the history. */ recordsFrom: isoDate.optional(),
  /** Days the person marked by hand, for their calories only. */
  dayTypes: z.record(isoDate, z.enum(['training', 'rest'])).optional(),
  /** Day screen. A name starting with "-" is a hidden card; a card not listed keeps its usual place. */
  tiles: z.array(text(40)).max(20).optional(), compact: z.boolean().optional(),
  quiet: z.object({ on: z.boolean(), from: z.string().regex(/^\d{2}:\d{2}$/), to: z.string().regex(/^\d{2}:\d{2}$/) }).optional(),
  /** Country for branded products (Open Food Facts name, such as "france"), or "world". */
  foodCountry: text(40).optional(), waterFromDrinks: z.boolean().optional(), /** The day's water worked out from the weight and the sport, instead of waterGoalMl. */ waterAuto: z.boolean().optional(),
  /** Tours and tips already seen. */
  seen: z.array(text(40)).max(60).optional(),
  /** Which parts the coach may read, and whether it looks at the week on its own. */
  coach: z.object({ share: z.partialRecord(z.enum(['training', 'food', 'body', 'health', 'notes']), z.boolean()).optional(), weekly: z.boolean().optional(), about: text(1500).optional() }).optional(),
  training: z.object({
    view: z.enum(['list', 'page']).optional(), sound: z.boolean().optional(), voice: z.enum(['off', 'calm', 'coach', 'short']).optional(), prepSec: num(0, 60).optional(),
    /** Rest after a warm-up set, a minute at most when not chosen; and before another exercise. 0 is the rest of the exercise. */ warmRestSec: num(0, 900).optional(), nextRestSec: num(0, 900).optional(),
    mute: z.array(text(20)).max(20).optional(), stillMin: num(0, 600).optional(), autoEndMin: num(0, 1440).optional(), flash: z.boolean().optional(),
  }).optional(),
})
export type Profile = z.infer<typeof profile>

/** Said about one workout, by a coach or by the person. */
export const comment = z.object({ workoutId: id, by: id, byName: text(80), text: text(2000).min(1), at: instant, coach: z.boolean().optional() })
/** Something another person did here: a workout sent, a comment, a target changed. */
export const NOTICES = ['assigned', 'comment', 'reply', 'changed', 'joined', 'left'] as const
export const notice = z.object({ type: z.enum(NOTICES), by: text(80), what: text(200).default(''), url: text(200).default('/'), at: instant, seen: z.boolean().optional() })
/** Small square picture, kept with the records so that it shows offline. */
export const avatar = z.object({ image: text(60000).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/) })

export const KINDS = {
  profile, plan, gym, band, food, recipe, diary, water, weight, measurement, exercise, exercisePref, routine, workout, supplement, intake, dayNote, fast, shopping, pantry, photo, health: healthDay, checkin, activity, pressure, measureType, pause, challenge, mealPlan, importLog, chat, comment, notice, avatar,
} as const
export type Kind = keyof typeof KINDS
export const kindNames = Object.keys(KINDS) as Kind[]
export type DataOf<K extends Kind> = z.infer<typeof KINDS[K]>

export const change = z.object({
  kind: z.enum(kindNames as [Kind, ...Kind[]]), id, updatedAt: z.number().int().positive(), deleted: z.boolean().optional(), data: z.unknown().optional(),
})
export type Change = { kind: Kind, id: string, updatedAt: number, deleted?: boolean, data?: unknown }
export type Rec<K extends Kind = Kind> = { kind: K, id: string, updatedAt: number, data: DataOf<K> }
let lastId = 0
/** Ids sort in the order they were made, even within one millisecond. */
export const newId = () => (lastId = Math.max(Date.now(), lastId + 1)).toString(36) + Array.from(crypto.getRandomValues(new Uint8Array(6)), b => (b % 36).toString(36)).join('')
/** Health Connect answers a resting burn even for days without a single record: such a day says nothing. */
export const hollowDay = (d: object) => Object.keys(d).every(k => k === 'totalKcal' || k === 'date')
