import { withBody } from '@openlife/shared/bodyload.ts'
import { exerciseById } from '@openlife/shared/exercises.ts'
import { dailyWeights, trend } from '@openlife/shared/nutrition.ts'
import type { Workout } from '@openlife/shared/schema.ts'
import type { Store } from './store.ts'

/** Adds to a workout the body weight its pull-ups and push-ups lifted. The weights are read once, and only when needed. */
export function bodied(store: Pick<Store, 'list' | 'get'>, user: string): (w: Workout) => Workout {
  let t: ReturnType<typeof trend> | undefined
  return w => withBody(w, t ??= trend(dailyWeights(store.list(user, 'weight').map(x => x.data))), id => store.get(user, 'exercise', id) ?? exerciseById.get(id))
}
