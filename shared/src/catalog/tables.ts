// Every table, in the order the exercises are listed. The app loads this after it has opened; Node has it at once.
import { build, type CatalogExercise } from './build.ts'
import bells from './bells.ts'
import care from './care.ts'
import { COMMON } from './common.ts'
import core from './core.ts'
import floor from './floor.ts'
import gym from './gym.ts'
import iron from './iron.ts'
import jumps from './jumps.ts'
import legs from './legs.ts'
import move from './move.ts'
import olympic from './olympic.ts'
import power from './power.ts'
import pull from './pull.ts'
import pulley from './pulley.ts'
import push from './push.ts'
import sport from './sport.ts'
import supple from './supple.ts'

export const TABLES = [push, pull, legs, core, power, move, iron, pulley, gym, floor, olympic, bells, jumps, sport, supple, care]
/** Everyday exercises first, then the plain ones, then their variants; a variant of a variant goes under the exercise at the top. */
export function finish(built: CatalogExercise[]): CatalogExercise[] {
  const by = new Map(built.map(e => [e.id, e]))
  for (const e of built) for (let i = 0, up = by.get(e.group!); i < 4 && up && up.group !== e.group; i++) { e.group = up.group!; up = by.get(e.group) }
  const rank = (e: CatalogExercise) => COMMON.has(e.id) ? 0 : e.mods ? 2 : 1
  return [0, 1, 2].flatMap(r => built.filter(e => rank(e) === r))
}
export const buildAll = () => finish(TABLES.flatMap(build))
/** The same without holding the screen: one table, a breath, the next. */
export async function buildSlowly(breathe: () => Promise<void>) { const out: CatalogExercise[] = []; for (const t of TABLES) { out.push(...build(t)); await breathe() } return finish(out) }
