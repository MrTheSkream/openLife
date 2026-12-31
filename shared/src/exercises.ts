import type { CatalogExercise, ExerciseType } from './catalog/build.ts'
import { COMMON } from './catalog/common.ts'
import { FIRST } from './catalog/first.ts'
import { plain } from './foods.ts'
import type { EQUIPMENT, Muscle } from './schema.ts'

export { TYPES } from './catalog/types.ts'
export type { CatalogExercise, ExerciseType } from './catalog/build.ts'
export { COMMON }
/** Everyday exercises first, then every variant. In the app it starts with the everyday ones and is completed by `addExercises`. */
export const EXERCISES: CatalogExercise[] = [...FIRST]
export const exerciseById = new Map(EXERCISES.map(e => [e.id, e]))
/** `all` replaces the list; without it they are added at the end, for the few rare ones a person uses. */
export function addExercises(l: readonly CatalogExercise[], all = false) {
  if (all) EXERCISES.length = 0
  for (const e of l) { if (all || !exerciseById.has(e.id)) EXERCISES.push(e); exerciseById.set(e.id, e) }
}
/** Kinds of work with a place or a purpose of their own: found by whoever looks for them, never proposed by the app itself. */
const APART = new Set('rehab ankleBand foot prenatal pelvic chair senior chairStand yoga flow pilates reformer studio barre balance breath aqua tumble clubs clubHold mace ringStrength elbowLever strong sled agility drill isoPush clean snatch jerk complex kbFlow deckSquat boxing roll negative march gripper stretchLeg stretchCalf stretchUpper stretchBack mobility dynamic'.split(' '))
export const apart = (e: { how?: string }) => APART.has(e.how ?? '')
const GEAR = new Set('bb db db1 kb kb2 ez trap smith cable mach band plate mb bw'.split(' '))
/** How ready the app is to propose it: 2 an everyday exercise, 1 a plain one or the same with other gear, 0 a variant or something apart. */
export const usual = (e: { id: string, how?: string, mods?: readonly string[], group?: string }) => COMMON.has(e.id) ? 2 : e.mods && e.group !== e.id && !e.mods.every(m => GEAR.has(m)) || apart(e) ? 0 : 1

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
haltere|altere|halter|alter|dumbbell|dumbell|db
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
const EQUIP_WORDS: Partial<Record<Equip, string>> = { barbell: 'barre', dumbbell: 'haltere', kettlebell: 'kettlebell', machine: 'machine appareil', cable: 'poulie', smith: 'smith', bodyweight: 'poids corps bodyweight sans materiel', band: 'elastique', bench: 'banc bench', pullupBar: 'barre fixe traction bar', dipBars: 'barres paralleles parallel bars', ezBar: 'barre ez bar', trapBar: 'trap bar hexagonale hex', ball: 'ballon ball', plate: 'disque plate', rings: 'anneaux rings', landmine: 'landmine', straps: 'sangle suspension trx', sandbag: 'sac sable sandbag', sled: 'traineau sled', roller: 'rouleau', reformer: 'reformer pilates', bosu: 'bosu', club: 'massue mace club', bag: 'sac frappe bag' }
/** What a kind of work is called when its name does not say it. */
const HOW_WORDS: Record<string, string> = Object.fromEntries('yoga flow|yoga posture asana#pilates reformer studio|pilates#barre|danse ballet barre au sol#rehab ankleBand foot isoPush|reeducation kine rehab physio#chair senior chairStand|chaise senior assis chair#prenatal|grossesse enceinte pregnancy prenatal#pelvic|perinee pelvic floor grossesse#balance|equilibre balance proprioception#swim|natation nage piscine swim#aqua|aquagym piscine pool#boxing|boxe combat kickboxing#run walk drill agility|course running athletisme#jump drop|pliometrie plyo saut detente#strong|strongman homme fort#clean snatch jerk|halterophilie weightlifting olympic#breath|respiration breathing#stretchLeg stretchCalf stretchUpper stretchBack|etirement souplesse#mobility dynamic deepSquat passThrough|mobilite#roll|automassage massage#lever backLever planche handstand hspu muscleUp lsit ringStrength|gymnastique calisthenics street workout#rope|corde a sauter'.split('#').flatMap(l => { const [k, w] = l.split('|') as [string, string]; return k.split(' ').map(x => [x, w]) }))
const LEGS = new Set<string>(['glutes', 'quads', 'hamstrings', 'adductors', 'abductors', 'calves', 'hipFlexors'])
const STOP = new Set('a au aux de du des la le les l d un une et en sur the on in of to with and avec'.split(' '))
const stem = (w: string) => w.length > 3 ? w.replace(/(es|s|x|e)$/, '') : w
// Longest first, so that "single leg" is read before "leg".
const PAIRS = SAME.flatMap(g => g.slice(1).map(x => [x, g[0]!] as const)).sort((a, b) => b[0].length - a[0].length), QUICK = new RegExp(` (${PAIRS.map(p => p[0]).join('|')})s? `, 'g'), TO = new Map(PAIRS)
/** Every word of the table above: they are not spelling mistakes. */
export const SYNONYMS = new Set(SAME.flatMap(g => g.flatMap(x => x.split(' '))))
const unify = (s: string) => ` ${s.replace(/ /g, '  ')} `.replace(/ {2}/g, ' ').replace(QUICK, (_, x) => ` ${TO.get(x)} `).replace(QUICK, (_, x) => ` ${TO.get(x)} `).trim()
const tokens = (s: string) => { const l = unify(plain(s)).split(' ').filter(w => w && !STOP.has(w)).map(stem); return l.length ? l : plain(s).split(' ').filter(Boolean).map(stem) }
// Muscles and gear repeat all over the catalogue: each combination is cut into words once.
const seen = new Map<string, string>(), wordsOf = (s: string) => { let w = seen.get(s); if (w === undefined) seen.set(s, w = tokens(s).join(' ')); return w }
/** What a bare word means: "tractions" is the pull-up, not the weighted one. */
const MAIN = new Set('bench-press db-bench-press push-up dip ohp db-shoulder-press lateral-raise front-raise face-pull pull-up chin-up lat-pulldown barbell-row db-row seated-cable-row curl-db curl-barbell curl-hammer triceps-pushdown skull-crusher squat bodyweight-squat leg-press leg-extension leg-curl-lying lunge split-squat deadlift rdl hip-thrust glute-bridge calf-raise plank side-plank crunch leg-raise-hanging running walking cycling burpee'.split(' '))
/** Other names people give to an exercise, in both languages: gym slang, yoga, what another gym calls the machine. */
const ALSO: Record<string, string> = Object.fromEntries(`barbell-row|bent over row, bent over barbell row, rowing buste penché, rowing penché
db-shoulder-press|seated shoulder press, seated dumbbell press, développé haltères assis, shoulder press
db-shoulder-press-standing|dumbbell overhead press, overhead dumbbell press
db-incline-press|incline dumbbell bench press, dumbbell incline bench press
overhead-triceps-db|triceps extension, dumbbell triceps extension, french press
stiff-leg-deadlift-bb|stiff leg deadlift, sldl, jambes tendues
skull-crusher|skullcrusher, french press couché, lying triceps extension
pec-deck|butterfly, chest fly machine, machine fly, pec fly
machine-chest-press|chest press, presse pectoraux, développé machine
leg-curl-lying|ischios machine, hamstring curl, leg curl
leg-press|presse, presse inclinée, 45 degree leg press
hip-abduction|abducteurs machine, machine à fessiers écartement
hip-adduction|adducteurs machine
lat-pulldown|tirage poitrine, poulie haute, tirage dos
seated-cable-row|low row, poulie basse, tirage poulie basse
triceps-pushdown|tricep press down, poulie triceps
rear-delt-fly|reverse fly, bent over lateral raise, élévations buste penché
reverse-pec-deck|reverse butterfly, butterfly inversé
glute-kickback|donkey kick
face-pull|rear delt pull
ab-wheel|roulette, ab roller, rollout
bicycle-crunch|bicyclette
leg-raise-lying|leg raise, leg raises, relevé de jambes
snatch|snatch, arraché, squat snatch
rowing-machine|rower, rameur, erg
farmer-walk|farmer carry, farmers walk, farmers carry
box-jump|box jumps, saut boite
kb-swing|russian swing, swings
turkish-get-up|tgu
hip-thrust|hip thrusts, relevé de bassin
calf-raise|extension mollets, calf raises
bulgarian-split-squat|fente bulgare, fentes bulgares, rear foot elevated split squat, rfess
deep-squat-hold|malasana, guirlande, garland pose, third world squat
child-pose|balasana, child pose
stretch-downward-dog|adho mukha, downward dog, chien tete en bas
stretch-cobra|bhujangasana
stretch-pigeon|kapotasana, cygne, swan
stretch-butterfly|baddha konasana, cordonnier, bound angle
stretch-front-split|hanumanasana, singe, monkey pose
stretch-pancake|libellule, dragonfly
stretch-seated-fold|paschimottanasana, chenille, caterpillar
stretch-spinal-twist|supta matsyendrasana
stretch-bridge|urdhva dhanurasana, roue
stretch-figure-four|reclined pigeon, pigeon allongé
stretch-knee-to-chest|wind relieving pose
glute-bridge-hold|bridge pose, demi pont, setu bandhasana
crow-pose|frog stand, bakasana
yoga-warrior-1|virabhadrasana
yoga-warrior-2|virabhadrasana
yoga-tree|vrksasana
yoga-triangle|trikonasana
yoga-corpse|savasana
yoga-sun-a|surya namaskar
yoga-boat|navasana
jumping-jack|étoiles
burpee|burpees
mountain-climber|montées de genoux planche, grimpeur
wall-sit|chaise, isometric squat
nordic-curl|nordic hamstring curl
good-morning|flexion buste barre
band-side-walk|crab walk élastique, lateral band walk, monster walk latéral
planche-elbow-lever|mayurasana, paon, peacock pose
dead-bug|insecte mort
power-clean|clean, épaulé
ohp|strict press, military press`.split('\n').map(l => l.split('|') as [string, string]))
type Searchable = { id?: string, name: string, /** what the person calls it */ alias?: string | undefined, en?: string, primary?: readonly Muscle[], secondary?: readonly Muscle[], equipment?: readonly Equip[], ownEquipment?: readonly string[], perSide?: boolean, mods?: readonly string[], how?: string, stem?: string }
type Index = { fr: string, en: string, tf: string, te: string, all: string, /** other names, each between commas */ also: string }
const index = new WeakMap<object, Index>()
function indexOf(e: Searchable): Index {
  let i = index.get(e)
  if (!i) {
    const fr = plain(e.name), en = plain(e.en ?? ''), tf = ` ${tokens(e.name).join(' ')}`, te = ` ${tokens(e.en ?? '').join(' ')}`
    const side = e.perSide ? ` unilateral ${e.primary?.some(m => LEGS.has(m)) ? 'unejamb' : 'unbras'}` : ''
    const said = [e.alias, e.id ? ALSO[e.id] : undefined].filter(Boolean).join(', ') || undefined, also = said ? `,${said.split(', ').map(plain).join(',')},` : ''
    const more = [said ?? '', HOW_WORDS[e.how ?? ''] ?? '', ...(e.primary ?? []).map(m => MUSCLE_WORDS[m] ?? ''), ...(e.equipment ?? []).map(x => EQUIP_WORDS[x] ?? ''), ...(e.ownEquipment ?? [])].join(' ')
    index.set(e, i = { fr, en, tf, te, also, all: `${tf}${te}${side} ${wordsOf(more)}` })
  }
  return i
}
const BODY = new Set(Object.values(MUSCLE_WORDS).join(' ').split(' ').map(stem))
/** Every word must be found, in either language, in any order; whole names and everyday exercises come first. */
export function findExercises<T extends Searchable>(list: readonly T[], query: string): T[] {
  const said = plain(query), q = tokens(query)
  if (!q.length || !said) return [...list]
  // "dos" or "legs" alone is a part of the body before it is a word in a name.
  const out: { e: T, s: number }[] = [], has = (i: Index) => q.every(w => i.all.includes(` ${w}`) || w.length > 3 && i.all.includes(w)), body = q.length === 1 && BODY.has(q[0]!) && !/épaulé/i.test(query)
  for (const e of list) {
    const i = indexOf(e)
    if (!has(i)) continue
    let s = 0
    for (const [name, words] of [[i.fr, i.tf], [i.en, i.te]] as const) {
      if (!name) continue
      const hit = q.filter(w => words.includes(` ${w}`)).length
      if (!hit || body) continue
      s = Math.max(s, (hit === q.length ? 40 : hit / q.length * 15) + (name === said ? 100 : name.startsWith(said) ? 14 : 0) + (words.startsWith(` ${q[0]}`) ? 12 : 0) - Math.min(25, words.length / 3))
    }
    if (i.also && i.also.includes(`,${said}`)) s = Math.max(s, i.also.includes(`,${said},`) ? 90 : 55)
    if (body) s = e.primary?.some(m => tokens(MUSCLE_WORDS[m] ?? '').includes(q[0]!)) ? 25 : 0
    // The usual exercise before the others, a plain one before its variants, and each more special word a little further down.
    // A variant of a usual exercise shares its place when the query asks for it ("un bras", "pause").
    const base = q.length > 1 && e.mods && e.stem && COMMON.has(e.stem) ? exerciseById.get(e.stem) : undefined, asked = !!base && !has(indexOf(base))
    out.push({ e, s: s + (e.id && MAIN.has(e.id) ? 40 : e.id && COMMON.has(e.id) ? 30 : e.mods ? (asked ? MAIN.has(e.stem!) ? 36 : 26 : 0) - 4 * e.mods.length : 0) })
  }
  return out.sort((a, b) => b.s - a.s).map(x => x.e)
}

export type Group<T> = { head: T, more: T[] }
/** One row for an exercise and its variants, in the order they were found. Those in `alone` keep a row of their own. */
export function grouped<T extends { id: string, group?: string }>(l: readonly T[], alone: (e: T) => boolean = () => false): Group<T>[] {
  const by = new Map<string, Group<T>>(), out: Group<T>[] = []
  for (const e of l) {
    const own = alone(e), g = e.group && !own ? by.get(e.group) : undefined
    if (g) { g.more.push(e); continue }
    // An exercise of `alone` still leads its variants; one of its variants there leads nothing.
    const row = { head: e, more: [] }; out.push(row); if (e.group && !by.has(e.group) && (!own || e.id === e.group)) by.set(e.group, row)
  }
  return out
}
/** Prepares a part of the list for the first search, which is otherwise the slowest one. */
export const readyToSearch = (from: number, to: number) => { for (const e of EXERCISES.slice(from, to)) indexOf(e) }
