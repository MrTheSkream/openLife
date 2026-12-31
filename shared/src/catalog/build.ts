// Turns the readable tables of this folder into exercises.
//
// @family|type|main muscles|helpers|equipment|measure|animation|s (each side)   starts a group and sets its defaults
// id|français|english|variants|overrides                                        one exercise per line
//
// Equipment: a comma means "and", a slash means "or" (`dumbbell/kettlebell,bench`).
// Variants lists every combination that really exists, never all that could be written: `. pause one+pause`.
// `.` is the exercise itself; without it the line is only a stem for its variants. `one=db-row` keeps an older id.
// Overrides: p= s= e= m= a= h= t= (as above), `side`, `both`, g= (the exercise it is listed under; a ninth field in the header does it for a family).
import type { EQUIPMENT, Exercise } from '../schema.ts'
import { COMMON } from './common.ts'
import type { ExerciseType } from './types.ts'
export { TYPES, type ExerciseType } from './types.ts'

type Equip = typeof EQUIPMENT[number]
export type CatalogExercise = Exercise & {
  /** What the person calls it, when they named it themselves. */ alias?: string,
  id: string, en: string,
  /** family of instructions */ how?: string, /** line of the table it comes from */ stem?: string, /** variants it was built from */ mods?: string[], type?: ExerciseType,
  /** what is needed: one of each inner list */ gear?: Equip[][], /** the exercise it is a variant of; its own id when it stands alone */ group?: string,
}
type Mod = { fr?: string, en?: string, /** goes after the English name */ after?: boolean, gear?: Equip, extra?: Equip, m?: string, side?: boolean, a?: string }
/** What a variant changes: its words, its gear, how it is counted, and the animation. */
export const MODS: Record<string, Mod> = {
  // Gear
  bb: { fr: 'à la barre', en: 'Barbell', gear: 'barbell', a: 'bar' }, db: { fr: 'aux haltères', en: 'Dumbbell', gear: 'dumbbell', a: 'db' }, db1: { fr: 'à l’haltère', en: 'Dumbbell', gear: 'dumbbell', a: 'db1' },
  kb: { fr: 'au kettlebell', en: 'Kettlebell', gear: 'kettlebell', a: 'kb' }, kb2: { fr: 'à deux kettlebells', en: 'Double-kettlebell', gear: 'kettlebell', a: 'kb' }, ez: { fr: 'à la barre EZ', en: 'EZ-bar', gear: 'ezBar', a: 'ez' },
  swiss: { fr: 'à la barre suisse', en: 'Swiss-bar', gear: 'barbell', a: 'bar' }, ssb: { fr: 'à la barre de sécurité', en: 'Safety-bar', gear: 'barbell', a: 'bar' }, camb: { fr: 'à la barre cambrée', en: 'Cambered-bar', gear: 'barbell', a: 'bar' }, axle: { fr: 'à la barre épaisse', en: 'Axle-bar', gear: 'barbell', a: 'bar' },
  trap: { fr: 'à la trap bar', en: 'Trap bar', gear: 'trapBar', a: 'bar' }, smith: { fr: 'à la Smith', en: 'Smith machine', gear: 'smith', a: 'smith' }, cable: { fr: 'à la poulie', en: 'Cable', gear: 'cable', a: 'cable' },
  mach: { fr: 'à la machine', en: 'Machine', gear: 'machine', a: 'none' }, band: { fr: 'à l’élastique', en: 'Band', gear: 'band', m: 'r', a: 'band' }, plate: { fr: 'au disque', en: 'Plate', gear: 'plate', a: 'plate' },
  ring: { fr: 'aux anneaux', en: 'Ring', gear: 'rings' }, trx: { fr: 'aux sangles', en: 'Suspension', gear: 'straps' },
  mb: { fr: 'au médecine-ball', en: 'Medicine-ball', gear: 'ball', a: 'ball' }, sand: { fr: 'au sandbag', en: 'Sandbag', gear: 'sandbag', a: 'sand' }, bw: { fr: 'au poids du corps', en: 'Bodyweight', gear: 'bodyweight', m: 'r', a: 'none' },
  slider: { fr: 'sur patins', en: 'Slider', gear: 'other', m: 'r' }, stick: { fr: 'au bâton', en: 'Stick', gear: 'other', m: 'r' },
  // Load added to a bodyweight exercise, or resistance added to a bar
  w: { fr: 'avec lest', en: 'Weighted', extra: 'plate', m: 'w' }, bands: { fr: 'avec élastiques', en: 'Banded', extra: 'band', a: 'handBand' }, chains: { fr: 'avec chaînes', en: 'Chain-loaded', extra: 'other' },
  mini: { fr: 'avec mini-élastique', en: 'Mini-band', extra: 'band', a: 'kneeBand' }, assist: { fr: 'avec élastique d’aide', en: 'Band-assisted', extra: 'band', a: 'topBand' },
  ankle: { fr: 'avec lests aux chevilles', en: 'Ankle-weighted', extra: 'other' },
  // Grip
  wide: { fr: 'prise large', en: 'Wide-grip' }, close: { fr: 'prise serrée', en: 'Close-grip' }, neutral: { fr: 'prise neutre', en: 'Neutral-grip' }, sup: { fr: 'prise supination', en: 'Underhand' },
  snatch: { fr: 'prise d’arraché', en: 'Snatch-grip' }, rope: { fr: 'à la corde', en: 'Rope' }, towel: { fr: 'à la serviette', en: 'Towel', extra: 'other' },
  pron: { fr: 'prise pronation', en: 'Overhand' }, mixed: { fr: 'prise mixte', en: 'Mixed-grip' }, vbar: { fr: 'à la barre en V', en: 'V-bar' }, fat: { fr: 'à poignée épaisse', en: 'Thick-grip' }, false: { fr: 'en fausse prise', en: 'False-grip' },
  // Position
  seat: { fr: 'assis', en: 'Seated', a: 'seat' }, stand: { fr: 'debout', en: 'Standing' }, half: { fr: 'en chevalier servant', en: 'Half-kneeling', a: 'halfk' }, tall: { fr: 'à genoux', en: 'Tall-kneeling', a: 'kneel' }, split: { fr: 'en position fendue', en: 'Split-stance', a: 'split' }, incl: { fr: 'sur banc incliné', en: 'Incline', extra: 'bench' },
  wst: { fr: 'pieds écartés', en: 'Wide-stance' }, nst: { fr: 'pieds serrés', en: 'Narrow-stance' }, hi: { fr: 'pieds hauts', en: 'with high feet', after: true }, lo: { fr: 'pieds bas', en: 'with low feet', after: true },
  bst: { fr: 'pieds décalés', en: 'B-stance', side: true, a: 'bst' }, sl: { fr: 'debout sur une jambe', en: 'Single-leg-stance', side: true, a: 'leg' }, bosu: { fr: 'sur BOSU', en: 'BOSU', extra: 'bosu', a: 'dome' },
  heels: { fr: 'talons surélevés', en: 'Heel-elevated', extra: 'plate', a: 'heels' },
  // One side, or one after the other
  one: { fr: 'à un bras', en: 'Single-arm', side: true, a: 'one' }, alt: { fr: 'en alternance', en: 'Alternating', a: 'alt' }, leg: { fr: 'sur une jambe', en: 'Single-leg', side: true, a: 'leg' }, uni: { fr: ', une jambe à la fois', en: 'Single-leg', side: true, a: 'leg' },
  // Way of doing it
  pause: { fr: 'avec pause', en: 'Paused', a: 'pause' }, dead: { fr: 'départ arrêté', en: 'Dead-stop' }, def: { fr: 'en déficit', en: 'Deficit', extra: 'plate', a: 'def' }, neg: { fr: 'en négatif', en: 'Negative' },
  tempo: { fr: ', descente lente', en: 'Slow-eccentric', a: 'tempo' }, half1: { fr: ', une répétition et demie', en: '1.5-rep', a: 'half1' }, top: { fr: ', moitié haute', en: 'Top-half', a: 'top' }, bot: { fr: ', moitié basse', en: 'Bottom-half', a: 'bot' }, pulse: { fr: 'en petites pulsations', en: 'Pulsing', a: 'pulse' }, speed: { fr: 'en vitesse', en: 'Speed', a: 'fast' },
}
const KEEP = /^(Romanian|Bulgarian|Arnold|Pendlay|Nordic|Copenhagen|Zercher|Spanish|Jefferson|Pallof|Russian|Turkish|Cuban|Bradford|Viking|Tate|Zottman|Meadows|Kroc|Kas|Larsen|Spoto|Smith|Sots|Svend|Superman|Jacob|Bayesian|Yates|Kelso|Lu |JM|W-|I-|Swiss|Pilates|Hatfield|Anderson|Kang|Gironda|Yates|Dimel|Steinborn|Scott|Gable|Hindu|Tibetan|Thai|Conan|Atlas|Scottish|Peterson|Cossack|Bosu|Olympic)/
const lower = (s: string) => KEEP.test(s) || /^[A-Z][A-Z-]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1)
const LOADS = new Set<Equip>(['barbell', 'dumbbell', 'kettlebell', 'cable', 'band', 'ezBar', 'trapBar', 'smith', 'sandbag', 'machine'])
const MEASURE = { w: 'weightReps', r: 'reps', t: 'time', d: 'distanceTime' } as const
const list = (s: string | undefined) => (s ? s.split(',') : []) as any[]

export function build(table: string): CatalogExercise[] {
  const out: CatalogExercise[] = []; let head: string[] = []
  for (const line of table.split('\n')) {
    if (!line.trim() || line.startsWith('//')) continue
    if (line.startsWith('@')) { head = line.slice(1).split('|').map(x => x.trim()); continue }
    const [id, fr, en, combos = '', over = ''] = line.split('|').map(x => x.trim()), o = Object.fromEntries(over.split(' ').filter(Boolean).map(x => { const i = x.indexOf('='); return i < 0 ? [x, '1'] : [x.slice(0, i), x.slice(i + 1)] })) as Record<string, string>
    const [how, type, p, s, e, m, a, side, under] = head
    for (const combo of combos ? combos.split(' ') : ['.']) {
      const [names, own] = combo.split('=') as [string, string?], mods = names === '.' ? [] : names.split('+')
      let nameFr = fr!, nameEn = en!, gear = (o.e ?? e ?? '').split(',').filter(Boolean).map(x => x.split('/') as Equip[]), measure = o.m ?? m!, each = !!(o.side ?? (o.both ? '' : side))
      const anim = [o.a ?? a!]
      for (const k of mods) {
        const x = MODS[k]; if (!x) throw new Error(`${id}: unknown variant ${k}`)
        if (k === 'one' || k === 'leg') nameFr = nameFr.replace('aux haltères', 'à l’haltère').replace('aux kettlebells', 'au kettlebell')
        nameFr += x.fr!.startsWith(',') ? x.fr : ` ${x.fr}`; nameEn = x.after ? `${nameEn} ${x.en}` : `${x.en} ${lower(nameEn)}`
        // Another load takes the place of the first one: a barbell lift done with dumbbells needs no barbell.
        if (x.gear) gear = [[x.gear], ...(LOADS.has(x.gear) || k === 'bw' ? gear.filter(g => !g.every(y => LOADS.has(y))) : gear)]
        if (x.extra && !gear.some(g => g.includes(x.extra!))) gear = [...gear, [x.extra]]
        if (x.m) measure = x.m
        if (x.side) each = true
        if (x.a) anim.push(x.a)
      }
      // A load takes the place of the body alone; a plate or a band added to it does not.
      if (mods.some(k => MODS[k]!.gear && k !== 'bw')) gear = gear.filter(g => g.join() !== 'bodyweight')
      out.push({
        id: own ?? [id, ...mods].join('-'), name: nameFr, en: nameEn, primary: list(o.p ?? p), secondary: list(o.s ?? s).filter(x => x !== '-'), equipment: [...new Set(gear.flat())], measure: MEASURE[measure as 'w'], ...(each ? { perSide: true } : {}),
        anim: anim.join('+'), how: o.h ?? how!, stem: id!, type: (o.t ?? type) as ExerciseType, gear, ...(mods.length ? { mods } : {}), group: o.g ?? (under || undefined),
      })
    }
  }
  // Rows of a list: an everyday exercise always has its own, a variant goes under the plain one of its line.
  const plainOf = new Map<string, string>()
  for (const e of out) if (!plainOf.has(e.stem!) || !e.mods) plainOf.set(e.stem!, e.id)
  for (const e of out) e.group = COMMON.has(e.id) ? e.id : COMMON.has(plainOf.get(e.stem!)!) ? plainOf.get(e.stem!)! : e.group ?? plainOf.get(e.stem!)!
  return out
}
