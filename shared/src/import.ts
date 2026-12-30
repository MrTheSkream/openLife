import { EXERCISES, findExercises, usual, type CatalogExercise } from './exercises.ts'
import { plain } from './foods.ts'
import { KINDS, type DoneSet, type Kind, type Nutrients, type Workout } from './schema.ts'

export type Imported = { kind: Kind, id: string, data: unknown }
export type Preview = { from: string, records: Imported[], counts: Record<string, number>, skipped: number, unknownExercises: string[] }

export function csvRows(text: string): string[][] {
  const t = text.replace(/^﻿/, ''), first = t.slice(0, t.indexOf('\n') + 1 || undefined), sep = [',', ';', '\t'].sort((a, b) => first.split(b).length - first.split(a).length)[0]!
  const rows: string[][] = []; let row: string[] = [], cell = '', q = false
  for (let i = 0; i < t.length; i++) {
    const c = t[i]!
    if (q) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++ } else q = false } else cell += c }
    else if (c === '"') q = true
    else if (c === sep) { row.push(cell); cell = '' }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = '' }
    else cell += c
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  return rows
}
export function csv(text: string): Record<string, string>[] {
  const rows = csvRows(text), head = (rows.shift() ?? []).map(h => plain(h))
  return rows.filter(r => r.some(x => x.trim())).map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])))
}
export const num = (s: string | undefined) => { const n = parseFloat((s ?? '').replace(/\s/g, '').replace(',', '.')); return Number.isFinite(n) ? n : undefined }
const pad = (n: number) => String(n).padStart(2, '0')
/** Local calendar day and instant of the many date styles found in exports. */
export function when(s: string | undefined): { date: string, at?: string } | null {
  if (!s) return null
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/)
  if (m) return { date: `${m[1]}-${m[2]}-${m[3]}`, ...(m[4] ? { at: new Date(+m[1]!, +m[2]! - 1, +m[3]!, +m[4]!, +m[5]!).toISOString() } : {}) }
  m = s.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})/)
  // 25/12 can only be day first; when both could be, day first too, as in Europe.
  if (m) { const [a, b] = [+m[1]!, +m[2]!], [d, mo] = b > 12 ? [b, a] : [a, b]; return mo <= 12 ? { date: `${m[3]}-${pad(mo)}-${pad(d)}` } : null }
  const d = new Date(s); return Number.isNaN(d.getTime()) ? null : { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, at: d.toISOString() }
}
export const hash = (s: string) => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { a = a * 33 ^ s.charCodeAt(i); b = b * 31 ^ s.charCodeAt(i) } return ((a >>> 0).toString(36) + (b >>> 0).toString(36)) }
export const pick = (r: Record<string, string>, ...keys: string[]) => { for (const k of keys) if (r[k]) return r[k]; return undefined }
const lb = 0.45359237

const EQUIP: Record<string, string[]> = { barbell: ['barbell'], dumbbell: ['dumbbell'], cable: ['cable'], machine: ['machine', 'cable'], smith: ['smith'], 'smith machine': ['smith'], bodyweight: ['bodyweight'], kettlebell: ['kettlebell'], band: ['band'], weighted: ['plate'], assisted: ['machine', 'band'] }
const ALIAS: Record<string, string> = { 'squat barbell': 'squat', 'incline bench press dumbbell': 'db-incline-press', 'overhead press dumbbell': 'db-shoulder-press-standing', 'seated overhead press dumbbell': 'db-shoulder-press', 'seated shoulder press dumbbell': 'db-shoulder-press', 'shoulder press barbell': 'ohp', 'decline bench press dumbbell': 'db-decline-press', 'triceps extension cable': 'overhead-triceps-cable', 'triceps extension': 'overhead-triceps-db', 'triceps pushdown cable': 'triceps-pushdown', 'calf raise': 'calf-raise', 'rowing machine': 'rowing-machine', 'rowing': 'rowing-machine', 'stiff leg deadlift': 'stiff-leg-deadlift-bb', 'snatch': 'snatch', 'snatch barbell': 'snatch', 'squat smith machine': 'smith-squat', 'bicep curl barbell': 'curl-barbell', 'bicep curl dumbbell': 'curl-db', 'bicep curl cable': 'curl-cable', 'bicep curl machine': 'curl-machine', 'shoulder press dumbbell': 'db-shoulder-press', 'chest dip': 'dip', 'triceps dip': 'dip', 'romanian deadlift barbell': 'rdl', 'romanian deadlift dumbbell': 'db-rdl', 'bent over row barbell': 'barbell-row', 'bent over one arm row dumbbell': 'db-row', 'dumbbell row': 'db-row', 'triceps extension dumbbell': 'overhead-triceps-db', 'hanging leg raise': 'leg-raise-hanging', 'strict military press barbell': 'ohp', 'seated row cable': 'seated-cable-row', 'incline curl dumbbell': 'curl-incline', 'lying leg curl machine': 'leg-curl-lying', 'seated leg curl machine': 'leg-curl-seated' }
/** Other apps write "Squat (Barbell)": the gear in brackets decides between look-alikes. */
export function matchExercise(name: string): string | null {
  const alias = ALIAS[plain(name)]; if (alias) return alias
  const gear = name.match(/\(([^)]*)\)/)?.[1]?.toLowerCase(), bare = name.replace(/\([^)]*\)/g, '').trim(), l = findExercises(EXERCISES, bare)
  const fit = gear && EQUIP[gear] ? l.filter(e => EQUIP[gear]!.some(x => (e.equipment as string[]).includes(x))) : l
  // An everyday exercise before a rare variant of it, then the plainest name.
  // Its very name first, then the usual exercises, then the plain ones, each group in the order the search gives.
  const said = plain(bare), exact = (e: CatalogExercise) => plain(e.en) === said || plain(e.name) === said
  return fit.map((e, i) => ({ e, r: (exact(e) ? 0 : 3 - usual(e)) * 1e5 + i })).sort((a, b) => a.r - b.r)[0]?.e.id ?? null
}
export function workouts(rows: Record<string, string>[], hevy: boolean): Preview {
  const m = new Map<string, { w: Workout, key: string }>(), custom = new Map<string, Imported>(), unknown = new Set<string>(); let skipped = 0
  const idOf = (name: string) => {
    const hit = matchExercise(name)
    if (hit) return hit
    const id = `my-${hash(name)}`; unknown.add(name)
    if (!custom.has(id)) custom.set(id, { kind: 'exercise', id, data: { name: name.slice(0, 120), primary: [], secondary: [], equipment: ['other'], measure: 'weightReps' } })
    return id
  }
  for (const r of rows) {
    const t = when(pick(r, 'start time', 'date')), name = pick(r, 'exercise title', 'exercise name', 'exercise'), title = pick(r, 'title', 'workout name') ?? 'Workout'
    if (!t || !name) { skipped++; continue }
    const kg = num(pick(r, 'weight kg')) ?? (num(pick(r, 'weight lbs')) != null ? Math.round(num(r['weight lbs'])! * lb * 100) / 100 : num(pick(r, 'weight'))), reps = num(r.reps), sec = num(pick(r, 'duration seconds', 'seconds')), km = num(pick(r, 'distance km', 'distance')), rpe = num(r.rpe), kind = pick(r, 'set type', 'set order') ?? ''
    if (/rest timer|note/i.test(kind)) continue
    if (!reps && !sec && !km) { skipped++; continue }
    const key = `${pick(r, 'start time', 'date')}|${title}`, cur = m.get(key) ?? { key, w: { date: t.date, name: title.slice(0, 120), exercises: [], ...(t.at ? { start: t.at } : {}) } as Workout }
    const end = when(pick(r, 'end time')); if (end?.at && t.at) { cur.w.end = end.at; cur.w.durationSec = Math.max(0, Math.min(172800, (Date.parse(end.at) - Date.parse(t.at)) / 1000)) }
    const id = idOf(name), last = cur.w.exercises.at(-1), e = last?.exerciseId === id ? last : (cur.w.exercises.push({ exerciseId: id, name: name.slice(0, 120), sets: [] }), cur.w.exercises.at(-1)!)
    const s: DoneSet = { type: /^w/i.test(kind) ? 'warmup' : /^d/i.test(kind) ? 'drop' : 'work', done: true, ...(reps ? { reps } : {}), ...(kg ? { kg } : {}), ...(sec ? { sec } : {}), ...(km ? { distanceM: Math.round(km * 1000) } : {}), ...(rpe ? { rir: Math.max(0, Math.min(10, 10 - rpe)) } : {}) }
    e.sets.push(s); m.set(key, cur)
  }
  const list = [...m.values()].map(({ w, key }) => ({ kind: 'workout' as const, id: `imp-${hash(key)}`, data: w }))
  return { from: hevy ? 'Hevy' : 'Strong', records: [...custom.values(), ...list], counts: { workout: list.length, ...(custom.size ? { exercise: custom.size } : {}) }, skipped, unknownExercises: [...unknown] }
}
const FOOD: [keyof Nutrients, string[]][] = [['energy', ['energy kcal', 'calories', 'calories kcal', 'kcal', 'energie kcal', 'cals kcal']], ['protein', ['protein g', 'protein', 'proteines g', 'prot g']], ['carbs', ['carbohydrates g', 'carbs g', 'carbohydrates', 'carbs', 'glucides g', 'net carbs g']], ['fat', ['fat g', 'fat', 'lipides g', 'matieres grasses g']], ['fiber', ['fiber g', 'fiber', 'fibre', 'fibres g']], ['sugar', ['sugars g', 'sugar', 'sugars', 'sucres g']], ['satFat', ['saturated g', 'saturated fat', 'sat fat g']]]
export const SLOT = (s: string) => /break|petit|matin/i.test(s) ? 'breakfast' : /lunch|dejeuner|midi/i.test(plain(s)) ? 'lunch' : /dinner|diner|supper|soir/i.test(plain(s)) ? 'dinner' : 'snacks'
function foods(rows: Record<string, string>[], from: string): Preview {
  const records: Imported[] = []; let skipped = 0
  rows.forEach((r, i) => {
    const t = when(pick(r, 'date', 'day')), nutrients = Object.fromEntries(FOOD.flatMap(([k, names]) => { const v = num(pick(r, ...names)); return v != null ? [[k, v]] : [] })) as Nutrients
    if (!t || nutrients.energy == null) { skipped++; return }
    const slot = pick(r, 'meal', 'group', 'type', 'repas') ?? '', name = pick(r, 'food name', 'food', 'name', 'aliment') ?? (slot || 'Import')
    records.push({ kind: 'diary', id: `imp-${hash(`${from}|${i}|${t.date}|${slot}|${name}|${nutrients.energy}`)}`, data: { date: t.date, slot: SLOT(slot), name: name.slice(0, 200), nutrients } })
  })
  return { from, records, counts: { diary: records.length }, skipped, unknownExercises: [] }
}
/** Reads a file and says what is in it. Ids come from the content, so importing twice adds nothing. */
export function readImport(name: string, text: string): Preview {
  if (/^\s*[{[]/.test(text)) {
    const j = JSON.parse(text)
    if (j?.app !== 'openLife' || !Array.isArray(j.records)) throw new Error('unknown')
    const counts: Record<string, number> = {}, records: Imported[] = []; let skipped = 0
    for (const r of j.records) { const s = KINDS[r?.kind as Kind]; if (!s || typeof r.id !== 'string' || !s.safeParse(r.data).success) { skipped++; continue } records.push({ kind: r.kind, id: r.id, data: r.data }); counts[r.kind] = (counts[r.kind] ?? 0) + 1 }
    return { from: 'openLife', records, counts, skipped, unknownExercises: [] }
  }
  return readRows(name, csv(text))
}
export function readRows(name: string, rows: Record<string, string>[]): Preview {
  const h = Object.keys(rows[0] ?? {}), has = (...k: string[]) => k.some(x => h.includes(x))
  if (has('exercise title')) return workouts(rows, true)
  if (has('exercise name')) return workouts(rows, false)
  if (has('date', 'day') && has(...FOOD[0]![1])) return foods(rows, has('food name') ? 'Cronometer' : /myfitness|nutrition-summary/i.test(name) ? 'MyFitnessPal' : 'CSV')
  const w = h.find(k => /^(weight|poids|body weight|bodyweight)/.test(k)), d = h.find(k => /^(date|day|time|jour)/.test(k))
  if (w && d) {
    const f = /lb/.test(w) ? lb : 1, records: Imported[] = []; let skipped = 0
    for (const r of rows) { const t = when(r[d]), kg = num(r[w]); if (!t || !kg || kg * f < 20 || kg * f > 500) { skipped++; continue } records.push({ kind: 'weight', id: `imp-${hash(`${r[d]}|${kg}`)}`, data: { date: t.date, kg: Math.round(kg * f * 100) / 100, source: 'import', ...(t.at ? { time: t.at } : {}) } }) }
    return { from: 'CSV', records, counts: { weight: records.length }, skipped, unknownExercises: [] }
  }
  throw new Error('unknown')
}
/** Spreadsheet versions of what people most often want out. */
export function toCsv(head: string[], rows: (string | number | undefined)[][]): string {
  // A cell starting with = + - @ would run as a formula in a spreadsheet.
  const c = (v: string | number | undefined) => { if (v == null) return ''; if (typeof v === 'number') return String(v); const s = /^[=+\-@\t]/.test(v) ? `'${v}` : v; return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
  return [head, ...rows].map(r => r.map(c).join(',')).join('\n')
}
