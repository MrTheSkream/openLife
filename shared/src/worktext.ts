import { addDays, weekdayOf } from './dates.ts'
import { COMMON, SYNONYMS, findExercises, type CatalogExercise } from './exercises.ts'
import { plain } from './foods.ts'
import { barOf } from './loads.ts'
import { figures } from './mealtext.ts'
import type { DoneSet, Exercise, Workout } from './schema.ts'
import { LB, MILE } from './units.ts'

// A whole workout written the way people write it, in French or in English, read without any AI. A line is cut into
// numbers and words; the words name the exercise, which says what the numbers can mean (reps, seconds, kilometres),
// and only then are the numbers read. What is not understood is shown as such, never guessed in silence.
export type TextSet = Omit<DoneSet, 'done' | 'type'> & { type: DoneSet['type'], repsMax?: number }
export type TextItem = {
  /** Same words, same key: the choice made for an exercise survives while the text is still being written. */ key: string, raw: string, name: string,
  exerciseId: string | null, /** false: shown for a second look */ sure: boolean, others: string[],
  sets: TextSet[], /** the numbers could be read another way */ doubt: boolean, group?: string, restSec?: number, tempo?: string, note?: string, /** kilos of the bar, counted because the load was given for one side of it */ barKg?: number, /** what is counted, for an exercise to be created */ measure: Exercise['measure'],
}
export type WorkoutText = { name?: string, date?: string, durationSec?: number, items: TextItem[], notes: string[] }
export type ReadOptions = {
  all: readonly CatalogExercise[], today: string, /** how often each exercise was done: decides between look-alikes */ used?: ReadonlyMap<string, number>,
  /** Unit of a load written without one. */ unitOf?: (exerciseId: string | null) => 'kg' | 'lb', /** Kilos of the bar an exercise is done with. */ barKgOf?: (exerciseId: string) => number | undefined, miles?: boolean, /** Exercises picked by hand, by key. Null when a new one is to be made. */ chosen?: Readonly<Record<string, string | null>>,
}

// ---- Words and numbers ---------------------------------------------------------------------------------------------
type Unit = 'kg' | 'lb' | 'k' | 's' | 'm' | 'km' | 'mi' | 'min' | 'reps' | 'sets' | 'rir' | 'rpe' | 'pct'
type Key = 'warm' | 'drop' | 'fail' | 'bw' | 'help' | 'added' | 'rest' | 'tempo' | 'side' | 'rir' | 'rpe'
type Tok = { s: number, e: number } & ({ t: 'num', v: number, u?: Unit | undefined, /** 10,8: a decimal, or two numbers */ two?: [number, number] | undefined, plus?: '+' | '-' | undefined } | { t: 'x' | 'at' | 'comma' | 'slash' | 'dash' | 'plus' | 'colon' | 'open' | 'close' | 'link' | 'next' } | { t: 'word', w: string } | { t: 'key', k: Key, w?: string })
/** Lower case without accents, one letter for one letter, so that places in it are places in the text. */
const flat = (s: string) => [...s.normalize('NFC')].map(c => { const x = c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); return x.length === c.length ? x : c === 'œ' || c === 'Œ' ? 'o' : c }).join('').replace(/[’‘`´]/g, "'").replace(/[“”″]/g, '"').replace(/[–—−]/g, '-').replace(/[×✕✖*]/g, 'x').replace(/[  \t]/g, ' ')
const UNITS: [RegExp, Unit][] = [[/^ ?(?:kgs?|kilos?|kilogrammes?)(?![a-wyz]|x[a-z])/, 'kg'], [/^ ?(?:lbs?|livres?|pounds?|#)(?![a-wyz]|x[a-z])/, 'lb'], [/^k(?![a-wyz]|x[a-z])/, 'k'], [/^ ?(?:kms?|kilometres?|kilometers?)(?![a-wyz]|x[a-z])/, 'km'], [/^ ?(?:miles?|mi)(?![a-wyz]|x[a-z])/, 'mi'], [/^ ?(?:min(?:ute)?s?|mn|')(?![a-wyz]|x[a-z])/, 'min'], [/^ ?(?:metres?|meters?|m)(?![a-wyz]|x[a-z])/, 'm'], [/^ ?(?:secondes?|seconds?|secs?|s|")(?![a-wyz]|x[a-z])/, 's'],
  [/^ ?(?:repetitions?|reps?\.?|r)(?![a-wyz]|x[a-z])/, 'reps'], [/^ ?(?:series?|sets?|tours?|rounds?)(?![a-wyz]|x[a-z])/, 'sets'], [/^ ?rir(?![a-wyz]|x[a-z])/, 'rir'], [/^ ?rpe(?![a-wyz]|x[a-z])/, 'rpe'], [/^ ?%/, 'pct']]
const KEYS: [RegExp, Key][] = [[/^(?:echauffements?|echauff?\.?|ech\.|warm[- ]?ups?|wu)(?![a-z])/, 'warm'], [/^(?:degressi(?:f|ve)s?|drop[- ]?sets?|drops?)(?![a-z])/, 'drop'], [/^(?:(?:jusqu'a |a )?l'?echec|a fond|echec|to failure|failure|amrap|max(?:imum|i)?)(?![a-z])/, 'fail'],
  [/^(?:au poids (?:du|de) corps|poids (?:du|de) corps|pdc|bodyweight|body weight|bw)(?![a-wyz]|x[a-z])/, 'bw'], [/^(?:(?:temps de )?repos|recuperation|recup|rest|pause)(?![a-z])|^r ?[=:]/, 'rest'], [/^tempo (\d(?:[- ]?[\dx]){2,3})/, 'tempo'], [/^(?:(?:de |par |pour )?chaque (?:cote|jambe|bras|main)|(?:par|\/) ?(?:cote|jambe|bras|main)|(?:each|per|a) (?:side|leg|arm|hand)|\/ ?(?:side|leg|arm))(?![a-z])/, 'side'], [/^rir(?![a-z])/, 'rir'], [/^rpe(?![a-z])/, 'rpe']]
const LINK = /^(?:de|d'|a|au|aux|avec|with|of|en|in|par|pour|for|at|by|les?|la|l'|the)(?![a-z])/, NEXT = /^(?:puis|ensuite|then|et|and|&)(?![a-z])/
/** Things that hold a number and are part of a name: "presse 45°", "squat 1 jambe". */
const NAMED = /^\d+ ?(?:°|deg(?:res)?(?![a-z])|(?:bras|jambes?|mains?|arms?|legs?|hands?|temps)(?![a-z]))/
function tokens(raw: string): Tok[] {
  const s = flat(raw), out: Tok[] = []; let i = 0
  const put = (t: Tok) => { out.push(t); i = t.e }, before = () => out.at(-1)
  while (i < s.length) {
    const r = s.slice(i), c = r[0]!; let m: RegExpMatchArray | null
    const named = r.match(NAMED)
    if (named && !(before()?.t === 'x') && !/^\d+ ?(?:temps)/.test(r)) { put({ t: 'word', w: named[0], s: i, e: i + named[0].length }); continue }
    if (/\d/.test(c)) {
      if ((m = r.match(/^(\d{1,2}):(\d\d)(?::(\d\d))?(?!\d)/))) { put({ t: 'num', u: 's', v: m[3] ? +m[1]! * 3600 + +m[2]! * 60 + +m[3] : +m[1]! * 60 + +m[2]!, s: i, e: i + m[0].length }); continue }
      if ((m = r.match(/^(\d{1,2}) ?h(?:eures?|ours?|rs?)?(?: ?(\d{1,2})(?![\d.,x])(?: ?(?:min(?:utes?)?|mn))?)?(?![a-z])/))) { put({ t: 'num', u: 's', v: +m[1]! * 3600 + +(m[2] ?? 0) * 60, s: i, e: i + m[0].length }); continue }
      // 2 min 30, 1'30, 25'30": the seconds that follow, unless they start something else (20 min 10 km).
      if ((m = r.match(/^(\d{1,3}) ?(?:min(?:utes?)?|mn|')(?: et)? ?(\d\d)(?! ?[a-z.,\d%x@])(?:"|'')?/) ?? r.match(/^(\d{1,3}) ?(?:min(?:utes?)?|mn|')(?: et)? ?(\d{1,2}) ?(?:s(?:ec(?:onde)?s?)?|")(?![a-z])/))) { put({ t: 'num', u: 's', v: +m[1]! * 60 + +m[2]!, s: i, e: i + m[0].length }); continue }
      m = r.match(/^\d+(?:[.,]\d+(?![.,]\d))?/)!; const end = i + m[0].length, part = m[0].split(/[.,]/), u = UNITS.find(([x, n]) => x.test(s.slice(end)) && !((n === 'rir' || n === 'rpe') && (+m![0].replace(',', '.') > 10 || /^ ?r(?:ir|pe) ?[:=]? ?\d/.test(s.slice(end))))), len = u ? s.slice(end).match(u[0])![0].length : 0, prev = before()
      const plus = prev && (prev.t === 'plus' || prev.t === 'dash') && prev.e === i && (s[prev.s - 1] === ' ' || prev.s === 0 || out.at(-2)?.t === 'key') ? prev.t === 'plus' ? '+' as const : '-' as const : undefined; if (plus) out.pop()
      put({ t: 'num', v: +m[0].replace(',', '.'), ...(u ? { u: u[1] } : {}), ...(part[1] && !u && /,/.test(m[0]) && +part[1] < 100 && !/^0/.test(part[1]) ? { two: [+part[0]!, +part[1]] } : {}), ...(plus ? { plus } : {}), s: i, e: end + len }); continue
    }
    const key = KEYS.find(([x]) => x.test(r)); if (key) { const k = r.match(key[0])!; put({ t: 'key', k: key[1], ...(k[1] ? { w: k[1] } : {}), s: i, e: i + k[0].length }); continue }
    if ((m = r.match(/^x(?![a-z])|^x(?=(?:max|amrap|bw|pdc|echec)(?![a-z]))|^fois(?![a-z])/))) { put({ t: 'x', s: i, e: i + m[0].length }); continue }
    if (c === '@') { put({ t: 'at', s: i, e: i + 1 }); continue }
    if ((m = r.match(NEXT))) { put({ t: 'next', s: i, e: i + m[0].length }); continue }
    if ((m = r.match(LINK))) { put({ t: /^(?:a|at)$/.test(m[0]) ? 'at' : 'link', s: i, e: i + m[0].length }); continue }
    if ((m = r.match(/^[a-z][a-z']*(?:-[a-z]+)*\.?/))) { const w = m[0].replace(/[.']+$/, '') || m[0]; put({ t: 'word', w, s: i, e: i + w.length }); continue }
    const one = ({ ',': 'comma', ';': 'next', '/': 'slash', '|': 'next', '.': 'comma', '-': 'dash', '+': 'plus', ':': 'colon', '=': 'colon', '(': 'open', ')': 'close', '[': 'open', ']': 'close' } as const)[c]
    if (one) put({ t: one, s: i, e: i + 1 }); else i++
  }
  // "4x10 - 10 kg": a dash with room on both sides, before a load, parts the two like a comma. "10-8" is one list.
  out.forEach((t, k) => { const n = out[k + 1]; if (t.t === 'dash' && k && s[t.s - 1] === ' ' && s[t.e] === ' ' && n?.t === 'num' && (n.u === 'kg' || n.u === 'lb')) out[k] = { t: 'comma', s: t.s, e: t.e } })
  // "lesté 20 kg", "aide de 15 kg": what the load is, when a number follows. Without one the word is part of the name.
  out.forEach((t, k) => { if (t.t !== 'word') return; const k2 = /^(?:lestee?s?|lest|weighted|added)$/.test(t.w) ? 'added' : /^(?:assiste?e?s?|assisted|aide|assistance|help)$/.test(t.w) ? 'help' : null, n = out.slice(k + 1).find(x => x.t !== 'link' && x.t !== 'at' && x.t !== 'colon' && x.t !== 'dash'); if (k2 && n?.t === 'num' && out[k - 1] && out[k - 1]!.t !== 'word' && out.slice(0, k).some(x => x.t === 'num')) out[k] = { t: 'key', k: k2, s: t.s, e: t.e } })
  return out
}

// ---- Which exercise ------------------------------------------------------------------------------------------------
/** What people write and no name holds. */
const ALIAS: Record<string, string> = Object.fromEntries(`running=footing|jogging|jog|courir|couru|course a pied|ran|a pied|endurance|ef
bench-press=bench|bench press|dev couche|dvp couche|developpe couche barre|couche barre|bp
db-bench-press=db bench|dc halteres|couche halteres|dumbbell bench
bench-press-incline=incline barre|incline bench|incline bench press|inclined bench|couche incline|developpe couche incline|dc incline|couche incline barre|di barre
lat-pulldown=tirage poitrine|tirage devant|tirage haut|poulie haute|pulldown|pulldowns|lat pull
seated-cable-row=tirage bas|tirage assis|poulie basse|tirage ventre
skull-crusher=barre front|barre au front|skullcrusher|skullcrushers|skull crushers
leg-press=presse 45|presse a 45|presse inclinee|cuisses presse
triceps-pushdown=extension triceps poulie|extension triceps a la poulie|extensions triceps poulie|extensions triceps a la poulie|pushdown|pushdowns|triceps corde|triceps poulie haute
back-extension=hyperextension|hyperextensions|hyper extension|banc lombaire
stair-climber=stairmaster|escaliers|escalator
hip-adduction=adducteurs|machine adducteurs|adductor
hip-abduction=abducteurs|machine abducteurs|abductor
rear-delt-fly=oiseau|oiseaux
walking=marcher|marche a pied|walked
cycling=velo route|cyclisme|cycling
stationary-bike=velo appart|velo d appartement|spinning|home trainer
rowing-machine=rameur|row erg|erg|rower
swimming=nage|nager|swam|piscine
squat=back squat|squat arriere|squat nuque
barbell-row=row|rows|rowing|rowings|bent over row
db-incline-press=couche incline halteres|developpe couche incline halteres|dc incline halteres|incline halteres|incline halt|di halteres|di halt
deadlift=dead lift|deads|dead
rdl=sdt roumain|sdt jambes tendues|rdl barre
ohp=dev militaire|dvp militaire|military press
lateral-raise=elevations|elevation laterale|lat raise|lat raises|laterales
crunch=abdos|abs
leg-curl-lying=ischio|ischios|ischio jambiers|hamstring|hamstrings|hamstring curl
leg-extension=quadri|quadriceps|quads|quad
plank=planche abdos`.split('\n').flatMap(l => { const [id, w] = l.split('=') as [string, string]; return w.split('|').map(x => [x, id]) }))
const distance = (a: string, b: string, most: number): number => {
  if (Math.abs(a.length - b.length) > most) return most + 1
  let two: number[] = [], one = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) { const row = [i]; for (let j = 1; j <= b.length; j++) row[j] = Math.min(one[j]! + 1, row[j - 1]! + 1, one[j - 1]! + +(a[i - 1] !== b[j - 1]), ...(i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? [two[j - 2]! + 1] : [])); two = one; one = row }
  return one[b.length]!
}
const vocab = new WeakMap<object, Set<string>>()
const wordsOf = (all: readonly CatalogExercise[]) => { let v = vocab.get(all); if (!v) { v = new Set([...all.flatMap(e => [...plain(e.name).split(' '), ...plain(e.en).split(' ')]), ...Object.keys(ALIAS).flatMap(k => k.split(' '))].filter(w => w.length > 2)); vocab.set(all, v) } return v }
/** The same for the everyday exercises only. */
const everyday = new WeakMap<object, readonly CatalogExercise[]>()
const usualOf = (all: readonly CatalogExercise[]) => { let l = everyday.get(all); if (!l) everyday.set(all, l = all.filter(e => COMMON.has(e.id))); return l }
/** The word people meant: "developé", "tration", "bensh". */
function spell(w: string, v: ReadonlySet<string>): string | null {
  if (w.length < 5 || v.has(w) || v.has(w.replace(/s$/, '')) || v.has(`${w}s`)) return w
  const most = w.length > 6 ? 2 : 1; let best: string | null = null, at = most + 1
  for (const x of v) { const d = distance(w, x, most); if (d < at || (d === at && best && x[0] === w[0] && best[0] !== w[0])) { best = x; at = d } }
  return best
}
export type Match = { id: string | null, sure: boolean, others: string[] }
/** The exercise behind a few words. `sure` is false when words were dropped or when a rare variant is the only thing found. */
export function matchText(name: string, all: readonly CatalogExercise[], used?: ReadonlyMap<string, number>): Match {
  const said = plain(name); if (!said) return { id: null, sure: false, others: [] }
  const find = (q: string) => { const a = ALIAS[q] ?? ALIAS[q.replace(/s$/, '')], l = findExercises(all, q), x = a && all.find(e => e.id === a); return x ? [x, ...l.filter(e => e !== x)] : l }
  const own = ALIAS[said] ? undefined : all.find(e => plain(e.name) === said || plain(e.en) === said); if (own) return { id: own.id, sure: true, others: find(said).filter(e => e !== own).slice(0, 5).map(e => e.id) }
  const v = wordsOf(all), words = said.split(' '), near = wordsOf(usualOf(all)), starts = (l: ReadonlySet<string>, w: string) => [...l].some(x => x.startsWith(w.replace(/s$/, '')))
  // "squatt" begins the rare "squatting", but one letter away there is an everyday word: that is the one.
  const typo = words.map(w => { if (w.length < 4 || SYNONYMS.has(w) || starts(near, w)) return w; if (!v.has(w) && starts(v, w)) { const u = spell(w, near); return u && distance(w, u, 1) < 2 ? u : w } return starts(v, w) ? w : spell(w, v) })
  const better = typo.every(Boolean) ? typo.join(' ') : said, right = words.filter((w, i) => typo[i] === w)
  let l = better === said ? find(said) : find(better), clean = better === said || right.length * 2 >= words.length || words.length === 1; if (!l.length) l = find(said)
  // Words nobody knows are left out one by one, and it is said.
  if (!l.length) { clean = false; const kept = right.filter(w => w.length > 2); for (let n = kept.length; n > 0 && !l.length; n--) for (const q of n === kept.length ? [kept] : [kept.slice(0, n), kept.slice(-n)]) { l = find(q.join(' ')); if (l.length) break } }
  if (!l.length) return { id: null, sure: false, others: [] }
  // Between look-alikes, the one this person does; never a longer name than the plainest one, or "squat" would become a rare variant.
  const extra = (e: CatalogExercise) => Math.min(plain(e.name).split(' ').length, plain(e.en).split(' ').length), first = l[0]!, mine = used && !ALIAS[said] ? l.slice(0, 8).filter(e => used.has(e.id) && extra(e) <= extra(first) + 1).sort((a, b) => used.get(b.id)! - used.get(a.id)!)[0] : undefined, best = mine && !used?.has(first.id) ? mine : first
  return { id: best.id, sure: clean && (COMMON.has(best.id) || !!used?.has(best.id) || l.length < 3 || !!ALIAS[said] || !best.mods?.length), others: l.filter(e => e !== best).slice(0, 5).map(e => e.id) }
}

// ---- Numbers into sets ---------------------------------------------------------------------------------------------
type Num = Extract<Tok, { t: 'num' }>
type List = { l: Num[], /** after "à", "@" or "lesté": a load */ load?: boolean, added?: boolean, help?: boolean, range?: boolean }
const both = (n: number) => Math.round(n * 1e4) / 1e4
type Ctx = { measure: Exercise['measure'], lb: boolean, miles: boolean }
/** One stretch of numbers about one exercise, cut at the commas that separate sets. */
function setsOf(toks: Tok[], c: Ctx): { sets: TextSet[], doubt: boolean, restSec?: number, tempo?: string, assisted: boolean } {
  let doubt = false, restSec: number | undefined, tempo: string | undefined, helped = false; const pounds = toks.some(t => t.t === 'num' && t.u === 'lb') && !toks.some(t => t.t === 'num' && t.u === 'kg')
  // Rest and tempo say nothing about a set: taken out first.
  const l: Tok[] = []
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i]!; if (t.t === 'key' && t.k === 'tempo') { tempo = t.w!.replace(/(?<=\w)(?=\w)|(?<=\w) (?=\w)/g, '-').replace(/-+/g, '-'); continue }
    if (t.t === 'key' && t.k === 'rest') {
      let k = i + 1; while (toks[k] && ['link', 'colon', 'at', 'dash'].includes(toks[k]!.t)) k++
      const n = toks[k], p = l.at(-1)?.t === 'link' ? l.at(-2) : l.at(-1), sec = (x: Num) => x.u === 's' ? x.v : x.u === 'min' ? x.v * 60 : x.u ? null : x.v > 9 ? x.v : x.v * 60
      if (n?.t === 'num' && sec(n) != null) { restSec = Math.min(3600, Math.round(sec(n)!)); i = k } else if (p?.t === 'num' && (p.u === 's' || p.u === 'min')) { restSec = Math.min(3600, Math.round(sec(p)!)); l.splice(l.lastIndexOf(p)) }
      continue
    }
    l.push(t)
  }
  const out: TextSet[] = [], isTime = c.measure === 'time', isDist = c.measure === 'distanceTime', kg = (n: Num) => both(n.u === 'lb' || (n.u !== 'kg' && n.u !== 'k' && (c.lb || pounds)) ? n.v * LB : n.v)
  const isKg = (n: Num) => n.u === 'kg' || n.u === 'lb' || (n.u === 'k' && !isDist), isSec = (n: Num) => n.u === 's' || n.u === 'min', isFar = (n: Num) => n.u === 'm' || n.u === 'km' || n.u === 'mi' || (n.u === 'k' && isDist), secs = (n: Num) => n.u === 'min' ? n.v * 60 : n.v, metres = (n: Num) => n.u === 'm' ? n.v : n.v * (n.u === 'mi' || (!n.u && c.miles) ? MILE : 1000), whole = (n: Num) => Number.isInteger(n.v) && !n.u && !n.plus
  // Between commas; bare numbers after a comma go on with what was said before: "10, 8, 6" or "3x8 80, 85, 90".
  const parts: Tok[][] = [[]]; l.forEach((t, i) => { if (t.t === 'comma' || t.t === 'next' || (t.t === 'slash' && splits(l, i))) parts.push([]); else parts.at(-1)!.push(t) })
  type Said = { s?: number, reps: Num[], range?: boolean, kg: Num[], sec: Num[], far: Num[], rir: number[], keys: Set<Key>, bare: Num[], added?: boolean, help?: boolean, solo: boolean }
  const all: Said[] = []; let type: TextSet['type'] = 'work'
  const blank = (): Said => ({ reps: [], kg: [], sec: [], far: [], rir: [], keys: new Set(), bare: [], solo: false })
  for (const part of parts) {
    if (!part.length) continue
    // Numbers joined by a slash or a dash are one list, those joined by x one chain.
    type Term = List & { fail?: boolean }; const chain: { terms: Term[], x: boolean[] } = { terms: [], x: [] }, extra: { at: number, k: Key }[] = []; let glue: 'x' | 'list' | null = null, load = false, added = false, help = false, effort: 'rir' | 'rpe' | null = null
    for (let i = 0; i < part.length; i++) {
      const t = part[i]!
      if (t.t === 'num') {
        const e = t.u === 'rir' || t.u === 'rpe' ? t.u : effort ?? (load && !t.u && t.v <= 10 && part[i - 1]?.t === 'at' && flatAt(part[i - 1]!) ? 'rpe' : null)
        if (e && t.v <= 10 && (t.u === e || !t.u)) { extra.push({ at: chain.terms.length, k: e }); (chain.terms.at(-1) ?? (chain.terms.push({ l: [] }), chain.x.push(false), chain.terms[0]!)).l.push({ ...t, u: 'rir', v: e === 'rpe' ? 10 - t.v : t.v }); effort = null; load = false; glue = null; const n = part[i + 2]; if (part[i + 1]?.t === 'dash' && n?.t === 'num' && !n.u && n.v <= 10) i += 2; continue }
        const last = chain.terms.at(-1), nums = last?.l.filter(n => n.u !== 'rir')
        if (glue === 'list' && nums?.length) last!.l.push(t); else { chain.terms.push({ l: [t], ...(load ? { load } : {}), ...(added || t.plus === '+' ? { added: true } : {}), ...(help || t.plus === '-' ? { help: true } : {}) }); chain.x.push(glue === 'x') }
        glue = null; load = added = help = false
      } else if (t.t === 'x') { glue = 'x'; if (!chain.terms.length) { chain.terms.push({ l: [] }); chain.x.push(false) } }
      else if (t.t === 'slash' || t.t === 'dash') glue = 'list'
      else if (t.t === 'at') load = true
      else if (t.t === 'key') { if (t.k === 'rir' || t.k === 'rpe') effort = t.k; else if (t.k === 'added') added = true; else if (t.k === 'help') help = true; else { extra.push({ at: chain.terms.length, k: t.k }); if (t.k === 'bw') { chain.terms.push({ l: [] }); chain.x.push(glue === 'x'); glue = null } else if (t.k === 'fail' && glue === 'x') { chain.terms.push({ l: [], fail: true }); chain.x.push(true); glue = null } } }
    }
    // Into groups: a new chain, or a load after a load that already has its reps, starts the next one.
    const said: Said[] = [blank()], cur = () => said.at(-1)!, start = () => { const p = cur(); if (p.s || p.reps.length || p.kg.length || p.sec.length || p.far.length || p.bare.length) said.push(blank()) }
    const { terms, x } = chain, runs: Term[][] = []; terms.forEach((t, i) => { if (x[i]) runs.at(-1)!.push(t); else runs.push([t]) })
    const lead = runs.length > 1 && runs[0]!.length === 1 && runs[0]![0]!.l.length === 1 && isKg(runs[0]![0]!.l[0]!) && runs.some(r => r.length > 1)
    let n = 0; if (!runs.length) extra.forEach(k => cur().keys.add(k.k))
    for (const [ri, run] of runs.entries()) {
      for (const t of run) { const e = t.l.filter(k => k.u === 'rir'); t.l = t.l.filter(k => k.u !== 'rir'); if (e.length) (run as { rir?: number[] }).rir = [...((run as { rir?: number[] }).rir ?? []), ...e.map(k => k.v)] }
      const ks = extra.filter(k => k.at > n && k.at <= n + run.length), rirs = (run as { rir?: number[] }).rir ?? []; if (!n) ks.unshift(...extra.filter(k => !k.at)); n += run.length
      const all1 = run.flatMap(t => t.l)
      if (run.length > 1 || run[0]!.l.some((k, i, a) => i === 0 && pairOf(a))) {
        // "185x3 lb": the unit at the end is the one of the load.
        if (run.length === 2 && run[0]!.l.length === 1 && run[1]!.l.length === 1) { const [a, b] = [run[0]!.l[0]!, run[1]!.l[0]!]; if (!a.u && (b.u === 'lb' || b.u === 'kg') && a.v > 30 && b.v <= 20) { a.u = b.u; delete b.u } }
        // "60-10" and "80/8" are a load and its reps when one of them is far too heavy to be reps.
        const pair = run.length === 1 ? pairOf(run[0]!.l) : null, terms = pair ? pair.map(k => ({ l: [k] }) as Term) : run
        const heavy = !!pair || terms.some(t => t.load || t.added || t.help || t.l.some(isKg)) || terms.filter(t => t.l.length).length > 2; if (heavy || !cur().kg.length || cur().reps.length || cur().s) start()
        const g = cur(), rest: Term[] = []
        for (const t of terms) { const k = t.l[0]; if (!k) continue; const some = (f: (q: Num) => boolean) => t.l.some(f); if (t.load || t.added || t.help || some(isKg)) { g.kg.push(...t.l); if (t.added) g.added = true; if (t.help) g.help = true } else if (some(isSec)) g.sec.push(...t.l); else if (some(isFar)) g.far.push(...t.l); else if (k.u === 'sets') g.s = k.v; else if (some(q => q.u === 'reps')) { g.reps.push(...t.l); if (rangeOf(t.l)) g.range = true } else if (k.u !== 'pct') rest.push(t) }
        const v = (t: Term | undefined) => t?.l[0]?.v ?? 0, setS = (t: Term | undefined) => { if (t && whole(t.l[0]!)) g.s = v(t); else if (t) doubt = true }, setR = (t: Term | undefined) => { if (t) { g.reps.push(...t.l); if (rangeOf(t.l)) g.range = true } }, setW = (t: Term | undefined) => { if (t) g.kg.push(...t.l) }, open = !run[0]!.l.length && !pair
        if (pair) { setW({ l: [pair[0]] }); g.kg = [pair[0]]; g.reps = [pair[1]] }
        else if (rest.length >= 3 && !g.kg.length) { if (v(rest[0]) > 12 && v(rest[2]) <= 12) { setW(rest[0]); setR(rest[1]); setS(rest[2]) } else { setS(rest[0]); setR(rest[1]); setW(rest[2]) } }
        else if (rest.length >= 2 && (g.kg.length || g.sec.length || g.far.length)) { const first = terms.findIndex(t => t === rest[0]) < terms.findIndex(t => t.l.some(q => isKg(q)) || t.load); if (!first && v(rest[1]) <= v(rest[0])) { setR(rest[0]); setS(rest[1]) } else { setS(rest[0]); setR(rest[1]) } }
        else if (rest.length === 2) {
          const [a, b] = rest as [Term, Term], A = v(a), B = v(b)
          if (b.l.length > 1 || a.l.length > 1) { if (a.l.length > 1) { setR(a); setS(b) } else if (A > 12 && c.measure === 'weightReps') { setW(a); setR(b) } else { setS(a); setR(b) } }
          else if (isTime) { if (A > 12 && B <= 10) { setS(b); g.sec.push(a.l[0]!) } else { setS(a); g.sec.push(b.l[0]!) } }
          else if (c.measure === 'reps') { if (A >= 10 && B <= 6) { setR(a); setS(b) } else { setS(a); setR(b) } }
          else if (B > 30 && A <= 30 && Number.isInteger(A)) { setR(a); setW(b) } else if (A > 10 || !Number.isInteger(A)) { setW(a); setR(b); if (A < 15) doubt = true }
          else { setS(a); setR(b) }
        }
        else if (rest.length === 1) { const t = rest[0]!; if (open) setR(t); else if (run.some(q => q.fail)) setS(t); else if (g.sec.length || g.far.length || g.reps.length || (g.kg.length && g.reps.length)) setS(t); else if (g.kg.length || ks.some(k => k.k === 'bw')) setR(t); else if (ks.some(k => k.k === 'fail') || g.s == null) setS(t); else setR(t) }
        g.rir.push(...rirs); ks.forEach(k => g.keys.add(k.k))
      } else {
        const t = run[0]!, k = t.l[0]; let g = cur()
        if (!k) { g.rir.push(...rirs); ks.forEach(q => g.keys.add(q.k)); continue }
        const some = (f: (q: Num) => boolean) => t.l.some(f), w = t.load || t.added || t.help || some(isKg)
        if (w && !isTimeish(t.l)) { if (g.kg.length && (g.reps.length || g.s) && (lead || (some(isKg) && runs[ri + 1] && !runs[ri + 1]!.some(q => q.l.some(isKg))))) { start(); g = cur() } g.kg.push(...t.l); if (t.added) g.added = true; if (t.help) g.help = true }
        else if (some(isSec)) { if (g.sec.length && !g.s) { start(); g = cur() } g.sec.push(...t.l) } else if (some(isFar)) g.far.push(...t.l)
        else if (k.u === 'sets') { if (g.s) { start(); g = cur() } g.s = k.v } else if (some(q => q.u === 'reps')) { if (g.reps.length && g.kg.length) { start(); g = cur() } g.reps.push(...t.l); if (rangeOf(t.l)) g.range = true }
        else if (k.u !== 'pct') { if (!g.s && !g.reps.length && !g.kg.length && rangeOf(t.l) && t.l.length === 2) { g.reps.push(...t.l); g.range = true } else g.bare.push(...t.l) }
        g.rir.push(...rirs); ks.forEach(q => g.keys.add(q.k))
      }
    }
    said.forEach(g => { g.solo = !g.s && !g.reps.length && !g.kg.length && !g.sec.length && !g.far.length && !g.keys.size && g.bare.length > 0 })
    // "10, 8, 6 à 60 kg": one list, whose load comes at the end.
    const prev = all.at(-1), head = said[0]!
    if (prev?.solo && head.bare.length && !head.s && !head.reps.length && !head.sec.length && !head.far.length) { prev.bare.push(...head.bare); prev.kg.push(...head.kg); prev.rir.push(...head.rir); head.keys.forEach(k => prev.keys.add(k)); prev.solo = head.solo; if (head.added) prev.added = true; if (head.help) prev.help = true; said.shift() }
    else if (prev && head.solo && said.length === 1 && head.bare.length === 1) { prev.bare.push(...head.bare); continue }
    else if (prev && (prev.s || (prev.reps.length && !prev.kg.length)) && said.length === 1 && head.kg.length && !head.s && !head.reps.length && !head.sec.length && !head.far.length && !head.bare.length) { prev.kg.push(...head.kg); prev.rir.push(...head.rir); continue }
    all.push(...said)
  }
  // "4 séries : 80x8, 80x8, …" announces what follows.
  for (const g of all.filter(g => all.length < 2 || !g.s || g.reps.length || g.kg.length || g.sec.length || g.far.length || g.bare.length || g.keys.has('fail'))) {
    // Bare numbers find their meaning from what the group already has.
    let bare = g.bare.flatMap(n => n.two && !(g.reps.length || g.s) && !isDist ? n.two.map((v): Num => ({ ...n, v, two: undefined })) : [n])
    if (bare.length && !g.kg.length && (g.reps.length || (g.s && isTime && g.sec.length))) { g.kg.push(...bare); bare = [] }
    if (bare.length && g.kg.length && g.reps.length) { if (bare.every(n => whole(n) && n.v <= 30) && !g.s) g.reps.push(...bare); else g.kg.push(...bare); bare = [] }
    if (bare.length && isTime && !g.sec.length) { g.sec.push(...bare); bare = [] }
    if (bare.length && isDist) { if (!g.sec.length) { g.sec.push(...bare.map((n): Num => ({ ...n, u: 'min' }))); if (!g.far.length) doubt = true } else if (!g.far.length) g.far.push(...bare.map((n): Num => ({ ...n, u: c.miles ? 'mi' : 'km' }))); bare = [] }
    if (bare.length) {
      const z = bare.at(-1)!
      if (bare.length > 1 && !g.kg.length && c.measure === 'weightReps' && (z.v >= 30 || !Number.isInteger(z.v)) && z.v > 1.5 * Math.max(...bare.slice(0, -1).map(n => n.v))) { g.kg.push(z); bare.pop() }
      if (bare.length === 1 && !g.kg.length && !g.s && c.measure === 'weightReps') { if (bare[0]!.v > 30 || !Number.isInteger(bare[0]!.v)) { doubt = true; g.kg.push(bare[0]!); bare = [] } }
      g.reps.push(...bare)
    }
    if (g.keys.has('warm')) type = 'warmup'; else if (g.keys.has('drop')) type = 'drop'; else if (type === 'warmup') type = 'work'
    if (g.help) helped = true
    const range = g.range && g.reps.length === 2 ? g.reps[1]!.v : undefined, reps = range ? [g.reps[0]!] : g.reps, much = Math.max(1, Math.min(30, g.s ?? Math.max(reps.length, g.sec.length > 1 && !isDist ? g.sec.length : 1, !reps.length || g.kg.length === reps.length || reps.length === 1 ? g.kg.length : 1, g.far.length)))
    if (!g.s && !reps.length && !g.kg.length && !g.sec.length && !g.far.length && !g.keys.has('fail')) continue
    for (const m of [reps.length, g.kg.length, g.sec.length]) if (g.s && m > 1 && m !== g.s) doubt = true
    const at = <T,>(a: T[], i: number): T | undefined => a[i] ?? a.at(-1)
    for (let i = 0; i < much; i++) {
      const r = at(reps, i), w = at(g.kg, i), t = at(g.sec, i), f = at(g.far, i), rir = g.rir.length > 1 ? at(g.rir, i) : g.rir[0], fail = g.keys.has('fail') && (!r || i === much - 1), set: TextSet = { type: type === 'warmup' && (t || f) && !r ? 'work' : type }
      if (r) set.reps = Math.min(1000, Math.round(r.v)); if (range && range > (r?.v ?? 0)) set.repsMax = Math.min(1000, range); if (w && w.v > 0) set.kg = Math.min(2000, kg(w)); if (t) set.sec = Math.min(86400, Math.round(secs(t))); if (f) set.distanceM = Math.min(1e6, Math.round(metres(f)))
      if (rir != null) set.rir = Math.max(0, Math.min(10, rir)); if (fail) set.failure = true; if (g.help) set.assisted = true; if (g.keys.has('side') && r) set.repsRight = set.reps!
      if ((set.reps ?? 0) > (c.measure === 'weightReps' ? 40 : 100) || (set.kg ?? 0) > 500 || (set.kg && !set.reps && !set.sec && !set.distanceM && !set.failure) || (r && !Number.isInteger(r.v))) doubt = true
      out.push(set)
    }
  }
  return { sets: out.slice(0, 100), doubt, ...(restSec ? { restSec } : {}), ...(tempo ? { tempo } : {}), assisted: helped }
}
/** "12 x 60 / 10 x 70": the slash parts two sets there, and one list in "10 / 8 / 6". */
const splits = (l: Tok[], i: number) => { const a = l[i - 1], n = l[i + 1]; return !!a && a.e < l[i]!.s && n?.t === 'num' && (l[i + 2]?.t === 'x' || ((n.u === 'kg' || n.u === 'lb') && !(a.t === 'num' && a.u))) }
/** "@", not "à". */
const flatAt = (t: Tok) => t.e - t.s === 1 && t.t === 'at'
const isTimeish = (l: Num[]) => l.some(n => n.u === 's' || n.u === 'min' || n.u === 'km' || n.u === 'mi' || n.u === 'm' || n.u === 'reps' || n.u === 'sets')
const rangeOf = (l: Num[]) => l.length === 2 && !l[0]!.u && l[1]!.v > l[0]!.v && l[1]!.v <= 30
/** A load next to its reps, whichever comes first. */
const pairOf = (l: Num[]): [Num, Num] | null => l.length !== 2 || l.some(n => n.u && n.u !== 'kg' && n.u !== 'lb' && n.u !== 'reps') || (l[0]!.u && l[1]!.u && l[0]!.u === l[1]!.u) ? null : l[0]!.v > 30 && l[1]!.v <= 30 && l[1]!.v < l[0]!.v / 1.5 && !(l[1]!.u === 'kg' || l[1]!.u === 'lb') ? [l[0]!, l[1]!] : l[1]!.v > 30 && l[0]!.v <= 30 && !(l[0]!.u === 'kg' || l[0]!.u === 'lb') ? [l[1]!, l[0]!] : null

// ---- Lines into exercises ------------------------------------------------------------------------------------------
type Part = { name: string, toks: Tok[], raw: string, note: string[], group?: string, /** under a title that says warm-up */ warm?: boolean, /** what was really done, told after what was planned */ redo?: Tok[] }
const DAYS = [['dimanche', 'sunday', 'dim', 'sun'], ['lundi', 'monday', 'lun', 'mon'], ['mardi', 'tuesday', 'mar', 'tue'], ['mercredi', 'wednesday', 'mer', 'wed'], ['jeudi', 'thursday', 'jeu', 'thu'], ['vendredi', 'friday', 'ven', 'fri'], ['samedi', 'saturday', 'sam', 'sat']], MONTHS = ['janvier|january|janv|jan', 'fevrier|february|fev|feb', 'mars|march', 'avril|april|avr|apr', 'mai|may', 'juin|june|jun', 'juillet|july|juil|jul', 'aout|august|aug', 'septembre|september|sept|sep', 'octobre|october|oct', 'novembre|november|nov', 'decembre|december|dec']
/** A day named at the start of a text, and what is left without it. Never later than today: this is about something done. */
export function dayIn(text: string, today: string): { date: string, rest: string } | null {
  const s = flat(text), cut = (m: RegExpMatchArray, date: string) => { const rest = `${text.slice(0, m.index)} ${text.slice(m.index! + m[0].length)}`.replace(/^\s*(?:le|on|the|du|of|:|,|-|–|\.)\s+|^[\s:,.–-]+|[\s:,–-]+$/gi, '').replace(/\s+/g, ' '); return { date, rest: /^(?:le|on|the|du)$/i.test(rest) ? '' : rest.replace(new RegExp(`^(?:${DAYS.flatMap(d => d.slice(0, 2)).join('|')})(?![a-z])[\\s:,.–-]*`, 'i'), '') } }, pad = (n: number) => String(n).padStart(2, '0')
  const full = (y: number, m: number, d: number) => { const x = `${y}-${pad(m)}-${pad(d)}`; return m >= 1 && m <= 12 && d >= 1 && d <= 31 && !Number.isNaN(Date.parse(x)) && new Date(x).toISOString().startsWith(x) ? x : null }, year = +today.slice(0, 4), past = (m: number, d: number) => { const x = full(year, m, d); return x && x > today ? full(year - 1, m, d) : x }
  let m = s.match(/\b(20\d\d)-(\d\d)-(\d\d)\b/); if (m) { const x = full(+m[1]!, +m[2]!, +m[3]!); if (x) return cut(m, x) }
  m = s.match(/(?<![\d,.x])(?:(?:le|on) )?(\d{1,2})[/.](\d{1,2})[/.](20\d\d|\d\d)(?![\d,.x])/); if (m) { const y = +m[3]! < 100 ? 2000 + +m[3]! : +m[3]!, x = full(y, +m[2]!, +m[1]!) ?? full(y, +m[1]!, +m[2]!); if (x) return cut(m, x) }
  m = s.match(/^(?:[a-z ]*?\b)?(?:le |on )?(\d{1,2})\/(\d{1,2})(?=\s*(?::|$|-)|\s+[a-z])/); if (m && (/^[^a-z]*$/.test(s) || s.includes(':') || (w => !w || isTitle(w))(s.replace(/\d+\/\d+/, '').replace(/^\s*(?:le|on)\b/, '').replace(/[ -]+/g, ' ').trim())) && +m[2]! <= 12 && +m[1]! <= 31) { const n = s.indexOf(`${m[1]}/${m[2]}`), x = past(+m[2]!, +m[1]!), k = Object.assign([`${m[1]}/${m[2]}`], { index: n }) as RegExpMatchArray; if (x) return cut(k, x) }
  m = s.match(new RegExp(`\\b(?:le |on )?(\\d{1,2})(?:er|st|nd|rd|th)? (${MONTHS.join('|')})\\.?(?: (20\\d\\d))?(?![a-z\\d])`)) ?? null; const named = (w: string) => MONTHS.findIndex(x => x.split('|').includes(w)) + 1
  if (m) { const x = m[3] ? full(+m[3], named(m[2]!), +m[1]!) : past(named(m[2]!), +m[1]!); if (x) return cut(m, x) }
  m = s.match(new RegExp(`\\b(${MONTHS.join('|')})\\.? (\\d{1,2})(?:st|nd|rd|th)?(?:,? (20\\d\\d))?(?![\\d,.x]|\\s*(?:x|kg|lb|rep|min|km))`)); if (m && m.index === 0) { const x = m[3] ? full(+m[3], named(m[1]!), +m[2]!) : past(named(m[1]!), +m[2]!); if (x) return cut(m, x) }
  m = s.match(/\b(avant[- ]hier|day before yesterday|hier(?: soir| matin)?|yesterday|aujourd'hui|today|ce matin|ce soir|this morning|tonight)\b/); if (m) return cut(m, addDays(today, /avant|before/.test(m[0]) ? -2 : /hier|yester/.test(m[0]) ? -1 : 0))
  m = s.match(new RegExp(`(?<![a-z'])(?:(${DAYS.map(d => d.slice(0, 2).join('|')).join('|')})(?: (?:dernier|passe|soir|matin))?(?![a-z])|^(${DAYS.map(d => d.slice(2).join('|')).join('|')})(?=\\.|:|$| *\\d))`)); if (m) { const d = DAYS.findIndex(x => x.includes(m![1] ?? m![2]!)); return cut(m, addDays(today, -((weekdayOf(today) - d + 7) % 7))) }
  return null
}
/** What people call a workout rather than an exercise. */
const TITLE = new Set('push pull legs leg upper lower full fullbody body haut bas corps du de la le jambes jambe dos pecs pectoraux bras epaules poitrine chest back arms shoulders day seance workout training entrainement muscu musculation cardio abdos core jour session matin midi soir fessiers cuisses ppl et and bloc force volume salle gym a b c triceps biceps morning evening glutes'.split(' '))
const isTitle = (n: string) => { const w = plain(n).split(' ').filter(x => !/^\d+$/.test(x)); return w.length > 0 && w.every(x => TITLE.has(x)) }
const SUPER = /^(?:super[- ]?set|superserie|bi-?set|biserie|tri-?set|circuit|finisher|ss)(?: (?:de (?:la )?fin|final|finisher))?\s*\d*\s*[:\-]?\s*/
/** Titles inside a workout: what follows is the warm-up, or the workout itself. */
const WARM = /^(?:l')?(?:echauffements?|warm[- ]?up)(?: general| articulaire)?\s*:?$/, MAIN = /^(?:(?:la|le|corps de(?: la)?|the|main) )?(?:seance|exercices?|travail|workout|exercises?|work)(?: principale?)?\s*:?$/
/** "J'ai fait 10, 8, 6": what was done, after what was planned. */
const DID = /^(?:(?:mais|et|but|and),? )?(?:en vrai |finalement |au final |actually )?(?:j'? ?ai|on a|i|we)(?: (?:seulement|juste|only|just))? (?:fai[ts]e?s?|reussi|tenu|did|got|managed)(?: (?:que|seulement|juste|only|just))?\s*:?\s+(?=\d)/
/** "Y a que les dips où j'ai fait 5, 1, 1": the one exercise that went another way. */
const BUT = /^(?:(?:il )?(?:y a|n'y a|y avait) (?:que|juste)|sauf|a part|excepte|except(?: for)?|only)\s+(?:(?:pour|sur|for|on)\s+)?(?:(?:les?|la|the)\s+|l')?(.+?)\s*,?\s*(?:ou|where|:)?\s*(?:j'? ?ai|on a|i)\s+(?:fai[ts]e?s?|reussi|tenu|did|got)(?: (?:que|seulement|only))?\s*:?\s+(?=\d)/
/** "10 kg de chaque côté": of a bar, that is half of what is on it. */
const PER_SIDE = /(\d+(?:[.,]\d+)?) ?(?:kgs?|kilos?|lbs?)? ?(?:de |par |pour |on |per )?(?:chaque |each |par |per )?(?:cote|side)(?![a-z])/
export function readWorkout(text: string, o: ReadOptions): WorkoutText {
  const out: WorkoutText = { items: [], notes: [] }, parts: Part[] = [], known = new Map<string, Match>(), match = (n: string) => { const k = plain(n); let m = known.get(k); if (!m) known.set(k, m = matchText(n, o.all, o.used)); return m }, exact = (n: string) => findExercises(o.all, n).length > 0 || !!ALIAS[plain(n)]
  const names = (n: string) => { const m = match(n); return !!m.id && (m.sure || exact(n)) }, group = () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[new Set(parts.flatMap(p => p.group ?? [])).size % 26]!
  let superset = 0, title = false, warm = 0, sup1 = -1, tags = 0; const lines = figures(text.slice(0, 20000)).replace(/(\d[^\n]*?)[ ,]+((?:mais |but )?(?:j['’]ai|on a|i) (?:fai[ts]e?s?|did|got) (?=\d))/gi, '$1\n$2').split(/\r?\n/).slice(0, 300), titled = lines.map(l => flat(l).trim())
  for (const [at, line0] of lines.entries()) {
    let line = line0.trim().replace(/^(?:[-*•‣▪◦–—>]+\s+|[•‣▪◦]+|\d{1,2}[.)]\s+|\[[ x]?\]\s*)+/i, ''); if (!line) {
      // Room under a title is only room. A warm-up lasts until the next title, or to the first gap when there is none.
      if (superset === 3 && parts.length === sup1) continue
      superset = 0; if (warm === 1 && parts.length) warm = 0; continue
    }
    if (WARM.test(flat(line))) { warm = titled.slice(at + 1).some(l => MAIN.test(l) || SUPER.exec(l)?.[0] === l) ? 2 : 1; superset = 0; continue }
    if ((warm || parts.length) && MAIN.test(flat(line))) { warm = superset = 0; continue }
    // The day, the length and the name of the workout come before the first exercise.
    if (!out.date && !parts.length) { const d = dayIn(line, o.today), head = d && (/^[^:]*:\s*\S/.test(line) || line.endsWith(d.rest)); if (d && (head || !tokens(d.rest).some(t => t.t === 'num' && t.u !== 's' && t.u !== 'min'))) { out.date = d.date; line = d.rest.replace(/^[:\s]+/, ''); if (!line) continue } }
    const did = parts.length ? flat(line).match(DID) : null, but = parts.length && !did ? flat(line).match(BUT) : null
    const after = did && line.slice(did[0].length), words = after ? tokens(after).filter(t => t.t === 'word').map(t => after.slice(t.s, t.e)).join(' ') : ''
    if (after && !(words && names(words))) { const p = parts.at(-1)!, toks = tokens(after).filter(t => t.t !== 'word'); if (words) p.note.push(words); p.raw += `\n${line}`; if (p.toks.some(t => t.t === 'num')) p.redo = toks; else p.toks = toks; continue }
    if (but) { const n = match(but[1]!).id, p = parts.findLast(q => plain(q.name) === plain(but[1]!) || (!!n && match(q.name).id === n)); if (p) { const toks = tokens(line.slice(but[0].length)); p.raw += `\n${line}`; if (p.toks.some(t => t.t === 'num')) p.redo = toks; else p.toks = toks; continue } }
    line = line.replace(/^(?:j['’]ai fait|on a fait|fait|i did|did|today i did)\s*:?\s+(?=\S)/i, '')
    const len = flat(line).match(/^(?:duree|duration|temps total|total time|total)\s*:?\s*(.+)$/); if (len) { const n = tokens(len[1]!).find(t => t.t === 'num' && (t.u === 's' || t.u === 'min')) as Num | undefined; if (n) { out.durationSec = n.u === 'min' ? n.v * 60 : n.v; continue } }
    if (!parts.length && !title && !/\d ?(?:x|kg|lb|rep|km)/.test(flat(line))) { const m = flat(line).match(/^([a-z][a-z ,&+'/-]*?)[ ,:(-]*(\d{1,2} ?h ?\d{0,2}|\d{2,3} ?(?:min|mn)[a-z]*)\)?$/); if (m && (isTitle(m[1]!) || !match(m[1]!).id)) { const n = tokens(m[2]!)[0]; if (n?.t === 'num') { out.durationSec = n.u === 'min' ? n.v * 60 : n.v; line = line.slice(0, m[1]!.length).trim() } } }
    const letter = line.match(/^([A-H])([1-9])\s*[.:)\-]?\s+(?=\S)/i) ?? line.match(/^([A-H])([.)])\s+(?=\S)/); if (letter) line = line.slice(letter[0].length)
    const sup = flat(line).match(SUPER); if (sup) { line = line.slice(sup[0].length); superset = line ? 2 : 3; warm = 0; if (!line) { sup1 = parts.length; tags++; continue } }
    line = line.replace(/^(?:s[ée]rie|set|s)\s*(?:n°\s*)?\d+\s*[:.)\-]?\s+(?=\S)/i, '')
    const l = cut(line, exact, names), mark = letter ? `@${letter[1]!.toUpperCase()}` : superset === 3 ? `@+${tags}` : undefined
    if (!l.length) continue
    // Numbers alone go on with the exercise above; words alone are its name when numbers follow, a title at the top, or a note.
    const first = l[0]!, lead = /^[\d@+(]/.test(line)
    if (l.length === 1 && lead && parts.length && first.name && !names(first.name)) { first.note.push(first.name); first.name = '' }
    if (!first.name && parts.length) { const p = parts.at(-1)!; if (p.toks.length) p.toks.push({ t: 'comma', s: 0, e: 0 }); p.toks.push(...first.toks); p.note.push(...first.note); p.raw += `\n${line}`; l.shift() }
    else if (!first.name) { out.notes.push(line); continue }
    if (l.length > 1 && !parts.length && !title && !l.some(p => p.toks.some(t => t.t === 'num'))) { out.name = line.slice(0, 120); title = true; continue }
    if (l.length === 1 && !l[0]!.toks.some(t => t.t === 'num' || (t.t === 'key' && t.k === 'fail'))) {
      const n = l[0]!.name
      if (!parts.length && !title && (isTitle(n) || !match(n).sure)) { out.name = line.replace(/(?:\s+(?:du|de|le|la|of|on|the|and|et))+$|[\s:–-]+$/gi, '').slice(0, 120); title = true; continue }
      if (!(exact(n) && match(n).sure) || (n.split(' ').length > 6 && !match(n).sure)) { out.notes.push(line); if (plain(n).split(' ').length < 6) parts.push({ ...l[0]!, note: ['?'], ...(mark ? { group: mark } : {}), ...(warm ? { warm: true } : {}) }); continue }
    }
    const both = l.length > 1 && (superset === 2 || (l as Part[] & { plus?: boolean }).plus) ? group() : undefined
    for (const p of l) { if (both) p.group = both; else if (mark) p.group = mark; if (warm) p.warm = true; parts.push(p) }
    if (superset === 2) superset = 0
  }
  // A name that was only words, with no number under it: the note it already is.
  const counted = (p: Part) => p.toks.some(t => t.t === 'num' || (t.t === 'key' && t.k === 'fail')), kept = parts.filter(p => !(p.note[0] === '?' && !counted(p))); for (const p of kept) if (p.note[0] === '?') { p.note.shift(); const i = out.notes.indexOf(p.raw); if (i >= 0) out.notes.splice(i, 1) }
  const letters = [...new Set(kept.flatMap(p => p.group ?? []))]
  kept.forEach((p, i) => {
    const key = plain(p.name) || `?${i}`, chosen = o.chosen?.[key], m = chosen !== undefined ? { id: chosen, sure: true, others: match(p.name).others } : rower(match(p.name), p), ex = m.id ? o.all.find(e => e.id === m.id) : undefined
    const guess = (): Exercise['measure'] => { const n = p.toks.filter((t): t is Num => t.t === 'num'); return n.some(t => t.u === 'km' || t.u === 'mi') ? 'distanceTime' : n.some(t => t.u === 'kg' || t.u === 'lb' || t.u === 'k') ? 'weightReps' : n.length && n.some(t => t.u === 's' || t.u === 'min') && !p.toks.some(t => t.t === 'key' && t.k === 'rest') ? 'time' : p.toks.some(t => t.t === 'at') || n.length > 2 ? 'weightReps' : 'reps' }, measure = ex?.measure ?? guess()
    const c: Ctx = { measure, lb: (o.unitOf?.(m.id) ?? 'kg') === 'lb', miles: !!o.miles }, half = ex ? bar(p, ex, o) : undefined, r = setsOf(half != null ? p.toks.filter(t => !(t.t === 'key' && t.k === 'side')) : p.toks, c), mates = p.group ? kept.filter(q => q.group === p.group).length : 0
    const last = out.items.at(-1); if (p.group && last?.group && last.sets.length && r.sets.length === 1 && r.sets[0]!.kg && !r.sets[0]!.reps && !r.sets[0]!.sec) r.sets = last.sets.map(s => ({ ...s, kg: r.sets[0]!.kg! }))
    // What was done replaces what was planned; the loads stay unless others are given.
    if (p.redo) { const d = setsOf(p.redo, c); if (d.sets.length) { r.sets = d.sets.map((s, k) => { const was = r.sets[k] ?? r.sets.at(-1); return s.kg == null && was?.kg != null ? { ...s, kg: was.kg, ...(was.assisted ? { assisted: true } : {}) } : s }); r.doubt ||= d.doubt } }
    if (half != null) r.sets = r.sets.map(s => s.kg ? { ...s, kg: both(2 * s.kg + half) } : s)
    if (p.warm) r.sets = r.sets.map(s => s.type === 'work' && s.reps ? { ...s, type: 'warmup' as const } : s)
    if (ex && /assist/i.test(`${ex.id} ${ex.en}`)) r.sets = r.sets.map(s => ({ ...s, assisted: true }))
    out.items.push({ key, raw: p.raw, name: p.name, exerciseId: m.id, sure: m.sure, others: m.others, sets: r.sets, doubt: r.doubt || !r.sets.length, measure, ...(mates > 1 ? { group: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[letters.filter(g => kept.filter(q => q.group === g).length > 1).indexOf(p.group!) % 26]! } : {}), ...(r.restSec ? { restSec: r.restSec } : {}), ...(r.tempo ? { tempo: r.tempo } : {}), ...(p.note.length ? { note: p.note.join(', ').slice(0, 500) } : {}), ...(half != null && r.sets.some(s => s.kg) ? { barKg: half } : {}) })
  })
  // Two lines about the same exercise in a row are one exercise.
  out.items = out.items.reduce<TextItem[]>((l, x) => { const p = l.at(-1); if (p && p.key === x.key && !x.group && !p.group) { p.sets.push(...x.sets); p.raw += `\n${x.raw}`; p.doubt ||= x.doubt; if (p.restSec == null && x.restSec) p.restSec = x.restSec; if (x.note) p.note = [p.note, x.note].filter(Boolean).join(', ').slice(0, 500) } else l.push(x); return l }, [])
  return out
}
/** The bar to add when the load was given for one side of it. Nothing for dumbbells or machines: there a side is a side. */
function bar(p: Part, ex: CatalogExercise, o: ReadOptions): number | undefined {
  const m = flat(p.raw).match(PER_SIDE); if (!m || !p.toks.some(t => t.t === 'num' && t.v === +m[1]!.replace(',', '.') && (t.u === 'kg' || t.u === 'lb'))) return undefined
  return barOf({ equipment: ex.equipment, unit: 'kg', mine: 'kg' }) ? o.barKgOf?.(ex.id) ?? barOf({ equipment: ex.equipment, unit: 'kg', mine: 'kg' })!.barKg : undefined
}
/** Cuts one line into exercises: a run of words, then its numbers, or the numbers first ("10 pompes, 20 squats"). */
function cut(line: string, exact: (n: string) => boolean, names: (n: string) => boolean): Part[] {
  const toks = tokens(line), isRun = (t: Tok) => t.t === 'word', segs: { run: boolean, l: Tok[] }[] = []
  // Small words between two words belong to the name; brackets around words only are a note.
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i]!, last = segs.at(-1)
    if (isRun(t)) { if (last?.run) last.l.push(t); else segs.push({ run: true, l: [t] }); continue }
    const joins = last?.run && ['link', 'at', 'dash', 'slash', 'next'].includes(t.t) && (() => { let k = i + 1; while (toks[k] && (toks[k]!.t === 'link' || toks[k]!.t === 'at')) k++; return toks[k]?.t === 'word' && (t.t !== 'next' || /[a-z&]/.test(flat(line)[t.s]!)) && (t.t !== 'slash' || line[t.s - 1] !== ' ') && (t.t !== 'dash' || line[t.s - 1] !== ' ') })()
    if (joins) { last!.l.push(t); continue }
    if (last && !last.run) last.l.push(t); else segs.push({ run: false, l: [t] })
  }
  const say = (l: Tok[]) => line.slice(l[0]!.s, l.at(-1)!.e).trim(), nums = (l: Tok[] | undefined) => !!l?.some(t => t.t === 'num' || (t.t === 'key' && t.k === 'fail')), out: Part[] & { plus?: boolean } = []
  const SEP = new Set(['comma', 'slash', 'next', 'plus', 'colon', 'dash']), start = segs.findIndex(s => s.run); let pending: Tok[] = []
  if (start < 0) return toks.length ? [{ name: '', toks, raw: line, note: [] }] : []
  const after = nums(segs[0]!.run ? undefined : segs[0]!.l)
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i]!, cur = out.at(-1), next = segs[i + 1], prev = segs[i - 1]
    if (!s.run) {
      if (!after) { if (cur) cur.toks.push(...s.l); else pending.push(...s.l.filter(t => t.t === 'key')); continue }
      // Numbers first: those after the last separator belong to the name that follows.
      if (!cur) { pending = s.l; continue }
      const more = next && nums(s.l) && names(say(next.l)); if (!more) { cur.toks.push(...s.l); continue }
      const k = s.l.findLastIndex((t, n) => (t.t === 'next' || t.t === 'plus' || (t.t === 'comma') || (t.t === 'slash' && line[t.s - 1] === ' ')) && nums(s.l.slice(n))), load = k < 0 && s.l[0]!.t !== 'num' ? s.l.findIndex(t => t.t === 'num') + 1 : k < 0 && s.l[0]!.t === 'num' && (s.l[0]!.u === 'kg' || s.l[0]!.u === 'lb') ? 1 : 0
      cur.toks.push(...s.l.slice(0, k < 0 ? load : k)); pending = s.l.slice(k < 0 ? load : k + 1); continue
    }
    const name = say(s.l).replace(/^(?:apr[èe]s|ensuite|enfin|finally|after)\s+(?=\S)/i, ''), open = prev && !prev.run && prev.l.at(-1)?.t === 'open', gap = prev && !prev.run ? prev.l.at(-1)! : undefined, parted = !!gap && SEP.has(gap.t)
    if (!cur) { out.push({ name, toks: pending, raw: line, note: [] }); pending = []; continue }
    if (after && pending.length) { out.push({ name, toks: pending, raw: line, note: [] }); pending = []; if (gap?.t === 'plus') out.plus = true; continue }
    const goes = nums(next?.l) || (parted && !next && !after)
    // More of the same name, written after its numbers: "curl 3x10 haltères 12 kg".
    if (!open && !parted && exact(`${cur.name} ${name}`)) { cur.name += ` ${name}`; continue }
    if (!open && goes && (names(name) || (parted && nums(next?.l) && plain(name).length > 3))) { if (gap?.t === 'plus') out.plus = true; if (parted) { const at = cur.toks.lastIndexOf(gap!); if (at >= 0) cur.toks.splice(at) } out.push({ name, toks: [], raw: line, note: [] }); continue }
    cur.note.push(name)
  }
  if (pending.length && out.length) out.at(-1)!.toks.push(...pending)
  if (out.length > 1) out.forEach((p, i) => { p.raw = i ? p.name : p.name })
  return out
}
/** "Row 2000 m" is the machine, "row 3x8 60 kg" the bar. */
const rower = (m: Match, p: Part): Match => m.id === 'barbell-row' && /^row(?:ing)?s?$/.test(plain(p.name)) && p.toks.some(t => t.t === 'num' && (t.u === 'm' || t.u === 'km')) ? { ...m, id: 'rowing-machine', others: ['barbell-row', ...m.others] } : m
/** The items kept, as the exercises of a workout. */
export function exercisesOf(items: TextItem[], idOf: (i: TextItem) => { id: string, name: string } | null): Workout['exercises'] {
  return items.flatMap(i => { const e = idOf(i); return e && i.sets.length ? [{ exerciseId: e.id, name: e.name.slice(0, 120), ...(i.group ? { group: i.group } : {}), ...(i.restSec ? { restSec: i.restSec } : {}), ...(i.tempo ? { tempo: i.tempo } : {}), ...(i.note ? { note: i.note } : {}), sets: i.sets.map(({ repsMax: _, ...s }): DoneSet => ({ ...s, done: true })) }] : [] })
}
