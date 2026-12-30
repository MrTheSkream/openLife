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
})
export type Food = z.infer<typeof food>

export const ingredient = z.object({
  foodId: id.optional(), name: text(200), grams: num(0, 50000).optional(), nutrients,
})
export const recipe = z.object({
  name: text(200).min(1), servings: num(0.1, 200), cookedG: num(1, 100000).optional(),
  ingredients: z.array(ingredient).max(100), steps: text(20000).optional(), url: text(500).optional(),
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
})
export type DiaryEntry = z.infer<typeof diary>

export const water = z.object({ date: isoDate, ml: num(1, 10000), name: text(80).optional(), time: instant.optional() })
export const weight = z.object({ date: isoDate, kg: num(20, 500), time: instant.optional(), source: text(80).optional(), note: text(300).optional() })
export type Weight = z.infer<typeof weight>

export const MEASURES = ['waist', 'hips', 'chest', 'neck', 'shoulders', 'armL', 'armR', 'forearm', 'thighL', 'thighR', 'calf', 'bodyFat'] as const
export const measurement = z.object({
  date: isoDate, values: z.partialRecord(z.enum(MEASURES), num(0, 400)), note: text(300).optional(),
})

export const EQUIPMENT = ['barbell', 'dumbbell', 'kettlebell', 'machine', 'cable', 'smith', 'bodyweight', 'band', 'bench', 'pullupBar', 'dipBars', 'ezBar', 'trapBar', 'ball', 'plate', 'rings', 'cardio', 'other'] as const
export const MUSCLES = ['chest', 'frontDelts', 'sideDelts', 'rearDelts', 'triceps', 'biceps', 'forearms', 'lats', 'upperBack', 'traps', 'lowerBack', 'abs', 'obliques', 'glutes', 'quads', 'hamstrings', 'adductors', 'abductors', 'calves', 'hipFlexors', 'neck', 'cardio'] as const
export type Muscle = typeof MUSCLES[number]
export const MEASURE_BY = ['weightReps', 'reps', 'time', 'distanceTime'] as const
export const exercise = z.object({
  name: text(120).min(1), primary: z.array(z.enum(MUSCLES)).max(6), secondary: z.array(z.enum(MUSCLES)).max(12).default([]),
  equipment: z.array(z.enum(EQUIPMENT)).max(6), measure: z.enum(MEASURE_BY), perSide: z.boolean().optional(),
  anim: text(40).optional(), notes: text(3000).optional(), mediaId: id.optional(),
})
export type Exercise = z.infer<typeof exercise>

export const SET_TYPES = ['work', 'warmup', 'drop', 'restpause'] as const
export const doneSet = z.object({
  type: z.enum(SET_TYPES).default('work'),
  reps: num(0, 1000).optional(), repsRight: num(0, 1000).optional(), kg: num(0, 2000).optional(), sec: num(0, 86400).optional(),
  distanceM: num(0, 1e6).optional(), rir: num(0, 10).optional(),
  /** Help from a band or a machine: the set never counts as an unassisted record. */
  assisted: z.boolean().optional(), done: z.boolean().default(true), at: instant.optional(), hr: num(20, 260).optional(),
})
export type DoneSet = z.infer<typeof doneSet>
export const workout = z.object({
  date: isoDate, name: text(120).min(1), start: instant.optional(), end: instant.optional(), durationSec: num(0, 172800).optional(),
  routineId: id.optional(), notes: text(3000).optional(), gymId: id.optional(), active: z.boolean().optional(), importId: id.optional(),
  exercises: z.array(z.object({
    exerciseId: id, name: text(120), note: text(500).optional(), group: text(20).optional(),
    restSec: num(0, 3600).optional(), sets: z.array(doneSet).max(100),
  })).max(60),
})
export type Workout = z.infer<typeof workout>

export const RULES = ['none', 'linear', 'double', 'triple', 'greyskull', 'time'] as const
export const targetSet = z.object({
  type: z.enum(SET_TYPES).default('work'), reps: num(0, 1000).optional(), repsMax: num(0, 1000).optional(),
  kg: num(0, 2000).optional(), sec: num(0, 86400).optional(), distanceM: num(0, 1e6).optional(),
  assisted: z.boolean().optional(), restSec: num(0, 3600).optional(),
})
export type TargetSet = z.infer<typeof targetSet>
export const routineItem = z.object({
  exerciseId: id, sets: z.array(targetSet).min(1).max(50), restSec: num(0, 3600).default(90),
  group: text(20).optional(), note: text(500).optional(), backupId: id.optional(),
  progression: z.object({
    rule: z.enum(RULES), stepKg: num(0, 50).optional(), stepSec: num(0, 600).optional(), maxSets: num(1, 20).optional(),
    stallsBeforeDeload: num(1, 10).optional(), deloadPct: num(1, 50).optional(),
  }).optional(),
})
export type RoutineItem = z.infer<typeof routineItem>
export const routine = z.object({
  name: text(120).min(1), items: z.array(routineItem).max(60), color: text(20).optional(), notes: text(3000).optional(), archived: z.boolean().optional(),
})
export type Routine = z.infer<typeof routine>

export const plan = z.object({
  mode: z.enum(['week', 'rotation']), week: z.partialRecord(z.enum(['0', '1', '2', '3', '4', '5', '6']), z.array(id).max(5)).default({}),
  rotation: z.array(id).max(20).default([]), overrides: z.record(isoDate, z.array(id).max(5)).default({}),
  deloadEveryWeeks: num(0, 52).optional(), deloadStart: isoDate.optional(),
})
export type Plan = z.infer<typeof plan>

export const gym = z.object({
  name: text(80).min(1), barKg: num(0, 60).default(20), ezBarKg: num(0, 40).default(10), trapBarKg: num(0, 60).default(25), smithKg: num(0, 60).default(15),
  plates: z.array(z.object({ kg: num(0.1, 100), pairs: num(1, 50) })).max(30).default([]),
  dumbbells: z.array(num(0.5, 200)).max(100).default([]), equipment: z.array(z.enum(EQUIPMENT)).optional(), current: z.boolean().optional(),
})
export type Gym = z.infer<typeof gym>

export const supplement = z.object({
  name: text(120).min(1), dose: text(80).optional(), nutrients: nutrients.default({}), days: z.array(num(0, 6)).max(7).optional(),
  times: z.array(z.string().regex(/^\d{2}:\d{2}$/)).max(8).default([]), stock: num(0, 100000).optional(), paused: z.boolean().optional(),
})
export type Supplement = z.infer<typeof supplement>
export const intake = z.object({ supplementId: id, date: isoDate, time: text(5).optional(), at: instant.optional() })

export const dayNote = z.object({ text: text(2000).optional(), sleepFeel: num(1, 5).optional(), energy: num(1, 5).optional(), soreness: num(1, 5).optional(), stress: num(1, 5).optional() })
export const fast = z.object({ start: instant, end: instant.optional(), goalH: num(1, 168) })
export const shopping = z.object({ name: text(200).min(1), amount: text(80).optional(), checked: z.boolean().optional(), fromPlan: z.boolean().optional() })
export const photo = z.object({ date: isoDate, mediaId: id, view: z.enum(['front', 'side', 'back']).optional(), note: text(300).optional() })

export const sleepSession = z.object({
  id: text(120), start: instant, end: instant, inBedMin: num(0, 2880).optional(), asleepMin: num(0, 2880).optional(),
  stages: z.partialRecord(z.enum(['deep', 'rem', 'light', 'asleep', 'awake', 'unknown']), num(0, 2880)).optional(), source: text(120).optional(),
})
export const healthDay = z.object({
  steps: num(0, 300000).optional(), distanceM: num(0, 1e6).optional(), activeKcal: num(0, 20000).optional(), totalKcal: num(0, 30000).optional(),
  heart: z.object({ min: num(15, 260).optional(), avg: num(15, 260), max: num(15, 260).optional() }).optional(),
  restingHr: num(15, 200).optional(), hrvMs: num(0, 500).optional(), sleep: z.array(sleepSession).max(12).optional(),
  activities: z.array(z.object({ id: text(120), start: instant, end: instant, type: z.number(), title: text(200).optional(), source: text(120).optional() })).max(60).optional(),
  manual: z.boolean().optional(),
})
export type HealthDay = z.infer<typeof healthDay>
export const healthIngest = z.object({
  timeZone: text(64).optional(),
  days: z.array(healthDay.omit({ manual: true }).extend({
    date: isoDate,
    weights: z.array(z.object({ id: text(120), time: instant, kg: num(20, 500), source: text(120).optional() })).max(100).optional(),
  })).max(400),
})

export const checkin = z.object({
  date: isoDate, expenditure: num(500, 10000), measured: num(500, 10000).optional(), confidence: num(0, 1), trendKg: num(20, 500),
  ratePerWeek: z.number(), intake: num(0, 20000).optional(), target: num(500, 10000), note: text(1000).optional(),
})

export const profile = z.object({
  name: text(80).default(''), sex: z.enum(['male', 'female', 'other']).default('other'), birthYear: num(1900, 2100).optional(), heightCm: num(90, 260).optional(),
  lang: z.enum(['fr', 'en']).optional(), timeZone: text(64).optional(), dayStartH: num(0, 6).default(0), weekStart: z.union([z.literal(0), z.literal(1)]).default(1),
  units: z.enum(['metric', 'imperial']).default('metric'), energyUnit: z.enum(['kcal', 'kJ']).default('kcal'),
  activity: z.enum(['sedentary', 'light', 'moderate', 'high']).default('light'),
  goal: z.enum(['lose', 'maintain', 'gain']).default('maintain'), goalKg: num(20, 500).optional(), paceKgWeek: num(0, 2).optional(), pacePctWeek: num(0, 2).optional(), softLanding: z.boolean().default(true),
  /** Expenditure the person or a check-in settled on; the formula is used until then. */
  expenditure: num(500, 10000).optional(), kcalOverride: num(500, 10000).optional(),
  proteinPerKg: num(0, 5).default(1.8), proteinG: num(0, 600).optional(), proteinMinG: num(0, 600).optional(), fatPerKg: num(0, 3).default(0.8), fatG: num(0, 400).optional(), carbsG: num(0, 1500).optional(),
  weekdayAdjust: z.partialRecord(z.enum(['0', '1', '2', '3', '4', '5', '6']), num(-2000, 2000)).default({}), trainingDayKcal: num(0, 1000).default(0),
  meals: z.array(z.object({ id: text(40), name: text(60), share: num(0, 100).optional() })).max(10).optional(),
  waterGoalMl: num(0, 10000).default(2000), stepsGoal: num(0, 100000).default(8000), sleepGoalMin: num(0, 1000).default(450),
  nutrientTargets: nutrients.default({}), allergens: z.array(text(40)).default([]), effort: z.enum(['off', 'rir', 'rpe']).default('off'),
  oneRm: z.enum(['epley', 'brzycki', 'lombardi']).default('epley'), modules: z.record(z.string(), z.boolean()).default({}), cards: z.array(text(40)).optional(),
  reminders: z.record(z.string(), z.object({ on: z.boolean(), time: text(5).optional(), days: z.array(num(0, 6)).optional() })).default({}),
  onboarded: z.boolean().optional(),
})
export type Profile = z.infer<typeof profile>

export const KINDS = {
  profile, plan, gym, food, recipe, diary, water, weight, measurement, exercise, routine, workout, supplement, intake, dayNote, fast, shopping, photo, health: healthDay, checkin,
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
