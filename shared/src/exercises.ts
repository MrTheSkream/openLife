import { build, type CatalogExercise, type ExerciseType } from './catalog/build.ts'
import { COMMON } from './catalog/common.ts'
import bells from './catalog/bells.ts'
import care from './catalog/care.ts'
import core from './catalog/core.ts'
import floor from './catalog/floor.ts'
import gym from './catalog/gym.ts'
import iron from './catalog/iron.ts'
import jumps from './catalog/jumps.ts'
import legs from './catalog/legs.ts'
import move from './catalog/move.ts'
import olympic from './catalog/olympic.ts'
import power from './catalog/power.ts'
import pull from './catalog/pull.ts'
import pulley from './catalog/pulley.ts'
import push from './catalog/push.ts'
import sport from './catalog/sport.ts'
import supple from './catalog/supple.ts'
import { plain } from './foods.ts'
import type { EQUIPMENT, Muscle } from './schema.ts'

export { TYPES, type CatalogExercise, type ExerciseType } from './catalog/build.ts'
export { COMMON }
const built = build([push, pull, legs, core, power, move, olympic, bells, gym, iron, pulley, floor, jumps, sport, supple, care].join('\n'))
/** Everyday exercises first, then every variant. */
export const EXERCISES: CatalogExercise[] = [...built.filter(e => COMMON.has(e.id)), ...built.filter(e => !COMMON.has(e.id))]
export const exerciseById = new Map(EXERCISES.map(e => [e.id, e]))

type Equip = typeof EQUIPMENT[number]
/** What kind of effort it is; one of the person's own is guessed from what they filled in. */
export const typeOf = (e: Pick<CatalogExercise, 'type' | 'measure' | 'primary' | 'secondary' | 'baseId'>): ExerciseType => e.type ?? exerciseById.get(e.baseId ?? '')?.type ?? (e.measure === 'distanceTime' || e.primary.includes('cardio') ? 'cardio' : e.measure === 'time' ? 'hold' : e.primary.length + (e.secondary?.length ?? 0) > 2 ? 'compound' : 'isolation')
export type Filter = { muscles?: readonly Muscle[], equipment?: readonly string[], types?: readonly ExerciseType[] }
/** Inside one group any choice will do; the groups must all agree. */
export const matches = (e: CatalogExercise, f: Filter) =>
  (!f.muscles?.length || f.muscles.some(m => e.primary.includes(m))) && (!f.types?.length || f.types.includes(typeOf(e))) &&
  (!f.equipment?.length || f.equipment.some(x => (e.equipment as string[]).includes(x) || !!e.ownEquipment?.includes(x)))
/** Can it be done with this gear? Anything named by the person must be there too. */
export function doable(e: CatalogExercise, have: readonly string[], own: readonly string[] = []): boolean {
  const ok = (x: Equip) => x === 'bodyweight' || x === 'other' || have.includes(x)
  // A copy that kept the gear of its model also keeps its "one or the other".
  const base = e.baseId ? exerciseById.get(e.baseId) : undefined, same = base && base.equipment.join() === e.equipment.join() ? base.gear : undefined
  return (e.gear ?? same ?? e.equipment.map(x => [x])).every(g => g.some(ok)) && (e.ownEquipment ?? []).every(x => own.includes(x))
}

// Words people type that are not in the names. The first spelling of each group is what the others become.
const SAME = `unbras|un bras|a un bras|un seul bras|une main|d un bras|one arm|single arm|1 bras|1 arm|unilateral bras
unejambe|une jambe|une seule jambe|single leg|one leg|1 jambe|1 leg|pistol
unilateral|unilaterale|unilateraux|unilaterales
elastique|bande|band|resistance band|banded
kettlebell|girya|kb|kettle bell
sangle|trx|strap
haltere|dumbbell|dumbell|db
barre|barbell|bb
poulie|cable|cables|vis a vis
smith|cadre guide|multipower
traction|pull up|pullup|chin up|chinup
pompe|push up|pushup|press up
gainage|plank
developpe militaire|militaire|ohp|overhead press
souleve terre|deadlift|sdt
souleve terre roumain|rdl|romanian deadlift
squat bulgare|bss|bulgare
developpe couche|dc|bench press
developpe incline|di|incline press
swiss ball|gym ball|fitball|stability ball
medecine ball|med ball|medecine ball|medicine ball
rouleau|foam roller|foam roll
etirement|stretch|stretching|souplesse|assouplissement
echauffement|mobilite|mobility|warm up
rowing|row|tirage horizontal`.split('\n').map(l => l.split('|'))
const MUSCLE_WORDS: Partial<Record<Muscle, string>> = { chest: 'pectoraux pecs chest poitrine', frontDelts: 'epaules avant shoulders front delts deltoides', sideDelts: 'epaules cote shoulders side delts deltoides', rearDelts: 'epaules arriere shoulders rear delts deltoides', triceps: 'triceps bras arms', biceps: 'biceps bras arms', forearms: 'avant bras forearms poigne grip', lats: 'dos dorsaux lats back', upperBack: 'dos haut upper back rhomboides', traps: 'trapezes traps', lowerBack: 'lombaires lower back bas dos', abs: 'abdos abdominaux abs core', obliques: 'obliques abdos core', glutes: 'fessiers fesses glutes', quads: 'quadriceps cuisses quads jambes legs', hamstrings: 'ischios ischio jambiers hamstrings jambes legs', adductors: 'adducteurs adductors cuisses', abductors: 'abducteurs abductors hanche hip', calves: 'mollets calves jambes legs', hipFlexors: 'psoas flechisseurs hanche hip flexors', neck: 'cou nuque neck', cardio: 'cardio endurance' }
const EQUIP_WORDS: Partial<Record<Equip, string>> = { barbell: 'barre', dumbbell: 'haltere', kettlebell: 'kettlebell', machine: 'machine', cable: 'poulie', smith: 'smith', bodyweight: 'poids corps bodyweight sans materiel', band: 'elastique', bench: 'banc bench', pullupBar: 'barre fixe traction bar', dipBars: 'barres paralleles parallel bars', ezBar: 'barre ez bar', trapBar: 'trap bar hexagonale hex', ball: 'ballon ball', plate: 'disque plate', rings: 'anneaux rings', landmine: 'landmine', straps: 'sangle suspension trx', sandbag: 'sac sable sandbag', sled: 'traineau sled', roller: 'rouleau' }
const LEGS = new Set<string>(['glutes', 'quads', 'hamstrings', 'adductors', 'abductors', 'calves', 'hipFlexors'])
const STOP = new Set('a au aux de du des la le les l d un une et en sur the on in of to with and avec'.split(' '))
const stem = (w: string) => w.length > 3 ? w.replace(/(es|s|x|e)$/, '') : w
// Longest first, so that "single leg" is read before "leg".
const PAIRS = SAME.flatMap(g => g.slice(1).map(x => [x, g[0]!] as const)).sort((a, b) => b[0].length - a[0].length), QUICK = new RegExp(` (${PAIRS.map(p => p[0]).join('|')})s? `, 'g'), TO = new Map(PAIRS)
const unify = (s: string) => ` ${s.replace(/ /g, '  ')} `.replace(/ {2}/g, ' ').replace(QUICK, (_, x) => ` ${TO.get(x)} `).replace(QUICK, (_, x) => ` ${TO.get(x)} `).trim()
const tokens = (s: string) => { const l = unify(plain(s)).split(' ').filter(w => w && !STOP.has(w)).map(stem); return l.length ? l : plain(s).split(' ').filter(Boolean).map(stem) }
/** What a bare word means: "tractions" is the pull-up, not the weighted one. */
const MAIN = new Set('bench-press db-bench-press push-up dip ohp db-shoulder-press lateral-raise front-raise face-pull pull-up chin-up lat-pulldown barbell-row db-row seated-cable-row curl-db curl-barbell curl-hammer triceps-pushdown skull-crusher squat bodyweight-squat leg-press leg-extension leg-curl-lying lunge split-squat deadlift rdl hip-thrust glute-bridge calf-raise plank side-plank crunch leg-raise-hanging running walking cycling burpee'.split(' '))
type Searchable = { id?: string, name: string, en?: string, primary?: readonly Muscle[], secondary?: readonly Muscle[], equipment?: readonly Equip[], ownEquipment?: readonly string[], perSide?: boolean, mods?: readonly string[] }
type Index = { fr: string, en: string, tf: string, te: string, all: string }
const index = new WeakMap<object, Index>()
function indexOf(e: Searchable): Index {
  let i = index.get(e)
  if (!i) {
    const fr = plain(e.name), en = plain(e.en ?? ''), tf = ` ${tokens(e.name).join(' ')}`, te = ` ${tokens(e.en ?? '').join(' ')}`
    const side = e.perSide ? ` unilateral ${e.primary?.some(m => LEGS.has(m)) ? 'unejamb' : 'unbras'}` : ''
    const more = [...(e.primary ?? []).map(m => MUSCLE_WORDS[m] ?? ''), ...(e.equipment ?? []).map(x => EQUIP_WORDS[x] ?? ''), ...(e.ownEquipment ?? [])].join(' ')
    index.set(e, i = { fr, en, tf, te, all: `${tf}${te}${side} ${tokens(more).join(' ')}` })
  }
  return i
}
/** Every word must be found, in either language, in any order; whole names and everyday exercises come first. */
export function findExercises<T extends Searchable>(list: readonly T[], query: string): T[] {
  const said = plain(query), q = tokens(query)
  if (!q.length || !said) return [...list]
  const out: { e: T, s: number }[] = []
  for (const e of list) {
    const i = indexOf(e)
    if (!q.every(w => i.all.includes(` ${w}`) || w.length > 3 && i.all.includes(w))) continue
    let s = 0
    for (const [name, words] of [[i.fr, i.tf], [i.en, i.te]] as const) {
      if (!name) continue
      const hit = q.filter(w => words.includes(` ${w}`)).length
      if (!hit) continue
      s = Math.max(s, (hit === q.length ? 40 : hit / q.length * 15) + (name === said ? 100 : name.startsWith(said) ? 25 : 0) + (words.startsWith(` ${q[0]}`) ? 12 : 0) - Math.min(25, words.length / 3))
    }
    out.push({ e, s: s + (e.id && MAIN.has(e.id) ? 40 : e.id && COMMON.has(e.id) ? 30 : 0) })
  }
  return out.sort((a, b) => b.s - a.s).map(x => x.e)
}
