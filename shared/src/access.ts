import type { Kind } from './schema.ts'

/** The five drawers a person can open to a coach or to a program, each for reading or also for changing. */
export const CATEGORIES = ['food', 'train', 'body', 'health', 'profile'] as const
export type Category = typeof CATEGORIES[number]
export type Right = 'read' | 'write'
export type Grants = Partial<Record<Category, Right>>
/** Where each kind of record lives. A kind missing here, or set to null, is never given to anybody else. */
export const CATEGORY_OF: Partial<Record<Kind, Category | null>> = {
  food: 'food', recipe: 'food', diary: 'food', water: 'food', supplement: 'food', intake: 'food', fast: 'food', shopping: 'food', pantry: 'food', mealPlan: 'food', importLog: null,
  plan: 'train', gym: 'train', exercise: 'train', routine: 'train', workout: 'train', comment: 'train', exercisePref: 'train', band: 'train', activity: 'train', pause: 'train', challenge: 'train', chat: null,
  weight: 'body', measurement: 'body', photo: 'body', checkin: 'body', measureType: 'body',
  health: 'health', dayNote: 'health', pressure: 'health', profile: 'profile', avatar: 'profile', notice: null,
}
export const canRead = (g: Grants, k: Kind) => { const c = CATEGORY_OF[k]; return !!c && !!g[c] }
export const canWrite = (g: Grants, k: Kind) => { const c = CATEGORY_OF[k]; return !!c && g[c] === 'write' }
export function cleanGrants(x: unknown): Grants {
  const out: Grants = {}
  if (x && typeof x === 'object') for (const c of CATEGORIES) { const v = (x as Record<string, unknown>)[c]; if (v === 'read' || v === 'write') out[c] = v }
  return out
}
/** The widest of several rights. */
export const mergeGrants = (l: Grants[]): Grants => { const out: Grants = {}; for (const g of l) for (const c of CATEGORIES) if (g[c] === 'write' || (g[c] && !out[c])) out[c] = g[c]!; return out }
/** What a coach can be allowed to change; the rest is only ever read. */
export const COACH_MAY_CHANGE: Category[] = ['food', 'train', 'profile']
/** The targets a coach sets. The person's name, age or units stay theirs. */
export const COACH_FIELDS = ['goal', 'goalKg', 'paceKgWeek', 'pacePctWeek', 'kcalOverride', 'proteinPerKg', 'proteinG', 'proteinMinG', 'fatPerKg', 'fatG', 'carbsG', 'trainingDayKcal', 'weekdayAdjust', 'waterGoalMl', 'waterAuto', 'stepsGoal', 'sleepGoalMin'] as const
/** What each assistant tool needs. A tool missing here is not offered to a limited token. */
export const TOOL_NEEDS: Record<string, [Category, Right] | null> = {
  get_profile: ['profile', 'read'], update_profile: ['profile', 'write'], get_day: null, get_report: null,
  search_food: ['food', 'read'], log_meal: ['food', 'write'], update_entry: ['food', 'write'], log_water: ['food', 'write'], list_recipes: ['food', 'read'], save_recipe: ['food', 'write'], save_food: ['food', 'write'],
  get_pantry: ['food', 'read'], update_pantry: ['food', 'write'], get_shopping_list: ['food', 'read'], add_to_shopping_list: ['food', 'write'], check_shopping_item: ['food', 'write'], list_supplements: ['food', 'read'], save_supplement: ['food', 'write'], log_supplement: ['food', 'write'],
  log_weight: ['body', 'write'], log_measurements: ['body', 'write'], get_measurements: ['body', 'read'], log_health: ['health', 'write'], set_day_note: ['health', 'write'],
  search_exercises: ['train', 'read'], create_exercise: ['train', 'write'], list_workouts: ['train', 'read'], log_workout: ['train', 'write'], update_workout: ['train', 'write'], get_exercise_history: ['train', 'read'], get_training_plan: ['train', 'read'], save_routine: ['train', 'write'], set_plan: ['train', 'write'],
  get_exercise: ['train', 'read'], get_skill_ladders: ['train', 'read'], set_favorite_exercise: ['train', 'write'], save_band: ['train', 'write'],
  get_progress: ['train', 'read'], get_recovery: ['train', 'read'], list_activities: ['train', 'read'], log_activity: ['train', 'write'], update_activity: ['train', 'write'], get_recap: null, get_notes: ['health', 'read'], get_blood_pressure: ['health', 'read'], log_blood_pressure: ['health', 'write'],
  save_gym: ['train', 'write'], set_exercise_settings: ['train', 'write'], get_live_workout: ['train', 'read'], start_live_workout: ['train', 'write'], change_live_workout: ['train', 'write'], finish_live_workout: ['train', 'write'],
  delete_record: null,
}
export const toolAllowed = (g: Grants, tool: string) => { const n = TOOL_NEEDS[tool]; return n === undefined ? false : n === null || g[n[0]] === 'write' || g[n[0]] === n[1] }
