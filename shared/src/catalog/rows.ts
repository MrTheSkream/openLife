// The everyday exercises as short lines, so that the app can open with them before the whole catalogue is there.
import type { CatalogExercise } from './build.ts'

const list = (s: string | undefined) => (s ? s.split(',') : []) as any[]
export const toRow = (e: CatalogExercise) => [e.id, e.name, e.en, e.primary.join(), e.secondary.join(), e.gear!.map(g => g.join('/')).join(), e.measure, e.perSide ? 1 : '', e.anim, e.how, e.type, e.stem === e.id ? '' : e.stem, e.mods?.join('+') ?? '', e.group === e.id ? '' : e.group].join('|')
export function fromRow(row: string): CatalogExercise {
  const [id, name, en, p, s, g, measure, side, anim, how, type, stem, mods, group] = row.split('|') as [string, string, string, ...string[]], gear = list(g).map(x => x.split('/'))
  return { id, name, en, primary: list(p), secondary: list(s), equipment: [...new Set(gear.flat())], measure: measure as CatalogExercise['measure'], ...(side ? { perSide: true } : {}), anim, how, stem: stem || id, type: type as CatalogExercise['type'], gear, ...(mods ? { mods: mods.split('+') } : {}), group: group || id }
}
