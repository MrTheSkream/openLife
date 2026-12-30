// How to do each exercise, in both languages. Kept out of the start-up bundle: import it on demand.
import type { CatalogExercise } from '../catalog/build.ts'
import core from './core.ts'
import legs from './legs.ts'
import move from './move.ts'
import more from './more.ts'
import shared from './notes-shared.ts'
import moreNotes5 from './notes-more5.ts'
import moreNotes from './notes-more.ts'
import moreNotes3 from './notes-more3.ts'
import moreNotes4 from './notes-more4.ts'
import moreNotes2 from './notes-more2.ts'
import lower from './notes-lower.ts'
import rest from './notes-rest.ts'
import upper from './notes-upper.ts'
import own from './own.ts'
import power from './power.ts'
import pull from './pull.ts'
import push from './push.ts'
import special from './special.ts'

export type HowTo = { setup: string, steps: string[], mistakes: string[], /** what is special about this variant */ variant: string[] }
type Family = Omit<HowTo, 'variant'>
const FAMILIES = new Map<string, { fr: Family, en: Family }>(), NOTES = new Map<string, [string, string][]>()
const OWN: typeof FAMILIES = new Map()
const read = (line: string): Family => { const [doing = '', wrong = ''] = line.split(' || '), [setup = '', ...steps] = doing.split(' | '); return { setup, steps, mistakes: wrong.split(' | ') } }
for (const text of [push, pull, legs, core, power, move, special, more]) for (const block of text.trim().split('\n#')) { const [key, fr, en] = block.replace(/^#/, '').split('\n'); FAMILIES.set(key!, { fr: read(fr!), en: read(en!) }) }
for (const block of own.trim().split('\n#')) { const [ids, fr, en] = block.replace(/^#/, '').split('\n'); for (const id of ids!.split(',')) OWN.set(id, { fr: read(fr!), en: read(en!) }) }
for (const text of [upper, lower, rest, moreNotes, moreNotes2, moreNotes3, moreNotes4, moreNotes5, shared]) for (const line of text.trim().split('\n')) { if (!line) continue; const [ids, fr, en] = line.split('|'); for (const id of ids!.split(',')) NOTES.set(id, [...NOTES.get(id) ?? [], [fr!, en!]]) }
/** Families where the hard point is the top of the movement, so that is where a pause belongs. */
const TOP = new Set('pullup invertedRow barbellRow dbRow supportedRow seatedRow rearRow pulldown straightArm hipThrust gluteBridge gluteKick hydrant hipAbduction sideLeg calf tibialis legExtension legCurl bridgeCurl birdDog curl preacher wrist pushdown kickback lateral frontRaise rearFly facePull pullApart uprightRow shrug rotation proneRaise cableFly pecDeck backExtension reverseHyper superman crunch cableCrunch hangingRaise legRaise hipHike pullThrough legLift chair'.split(' '))
const BODY: Record<string, { fr: string, en: string }> = { seat: { fr: 'Assis au bord d’un banc', en: 'Sit on the edge of a bench' }, tall: { fr: 'À genoux sur un tapis', en: 'Kneel on a mat' }, half: { fr: 'Un genou au sol, l’autre pied devant', en: 'Kneel on one knee' } }
export const families = () => [...FAMILIES.keys()], noteIds = () => [...NOTES.keys(), ...OWN.keys()]

export function howTo(e: Pick<CatalogExercise, 'how' | 'stem' | 'mods'>, lang: 'fr' | 'en'): HowTo | null {
  const f = (OWN.get(e.stem ?? '') ?? FAMILIES.get(e.how ?? ''))?.[lang]
  if (!f) return null
  let setup = f.setup; const variant: string[] = [], add = (id: string) => { for (const x of NOTES.get(id) ?? []) { const n = x[lang === 'fr' ? 0 : 1]; if (n.startsWith('=')) setup = n.slice(1); else variant.push(n) } }
  if (e.stem) add(e.stem)
  for (const m of e.mods ?? []) if (e.stem) add(`${e.stem}+${m}`)
  for (const m of e.mods ?? []) if (m !== 'db' || !e.mods!.some(x => x === 'one' || x === 'alt')) add(m === 'pause' && TOP.has(e.how!) ? '~pauseTop' : `~${m}`)
  // Sitting or kneeling instead of standing: the starting position says so.
  const at = e.mods?.map(m => BODY[m]?.[lang]).find(Boolean); if (at) setup = lang === 'fr' ? setup.replace(/^(Debout|Assis)(?=[, ])/, at) : setup.replace(/^(Stand|Sit)(?=[, ])/, at)
  return { ...f, setup, variant: [...new Set(variant)] }
}
