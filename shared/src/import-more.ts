// More places to come from: Lose It, FatSecret, Lifesum, FitNotes, the Hevy API, zip files, and any table once its columns are named.
import { plain } from './foods.ts'
import { SLOT, csv, csvRows, hash, num, pick, readImport, readRows, when, workouts, type Imported, type Preview } from './import.ts'
import type { Kind, Nutrients } from './schema.ts'

export type ReadOptions = { /** 04/05 is April 5th */ monthFirst?: boolean | undefined, unit?: 'kg' | 'lb' | undefined }
/** `doubt` lists what the file does not say, so the person can settle it on the review page. */
export type Review = Preview & { doubt: ('dates' | 'unit')[], monthFirst: boolean, unit: 'kg' | 'lb' }
type Row = Record<string, string>
const lb = 0.45359237, SLASH = /^(\d{1,2})[/.](\d{1,2})[/.](\d{4}|\d{2})\b/
/** Whether slashed dates put the month first: settled by any day above 12, else unknown. */
export function monthFirst(values: string[]): boolean | null {
  let a = false, b = false
  for (const v of values) { const m = SLASH.exec(v); if (!m) continue; if (+m[1]! > 12) a = true; if (+m[2]! > 12) b = true }
  return a === b ? null : b
}
const MONTHS = ['jan', 'feb|fev', 'mar', 'apr|avr', 'may|mai', 'jun|juin', 'jul|juil', 'aug|aou', 'sep', 'oct', 'nov', 'dec']
/** "Thursday, January 4, 2024" or "jeudi 4 janvier 2024", as calendar text without a time zone. */
export function wordDate(s: string): string | null {
  const p = plain(s), y = p.match(/\b(20\d{2}|19\d{2})\b/)?.[1], d = p.match(/\b(\d{1,2})(st|nd|rd|th|er)?\b/)?.[1], m = MONTHS.findIndex(x => new RegExp(`\\b(${x})[a-z]*\\b`).test(p.replace(/\b(mar|mer|jeu|ven|sam|dim|lun|mon|tue|wed|thu|fri|sat|sun)(di|credi|dredi|edi|day|sday|nesday|rsday|urday|anche)\b/g, ''))) + 1
  return y && d && m && +d <= 31 ? `${y}-${String(m).padStart(2, '0')}-${d.padStart(2, '0')}` : null
}
const COLS: [keyof Nutrients | 'na' | 'kj', string[]][] = [
  ['energy', ['calories', 'energy kcal', 'calories kcal', 'kcal', 'cals', 'cals kcal', 'cal', 'energie kcal', 'energie', 'energy', 'calorien']], ['kj', ['kj', 'energy kj']], ['protein', ['protein g', 'protein', 'proteins', 'prot g', 'prot', 'proteines g', 'proteines', 'eiweiss']],
  ['carbs', ['carbohydrates g', 'carbs g', 'carbohydrates', 'carbs', 'carb g', 'glucides g', 'glucides', 'kohlenhydrate']], ['fat', ['fat g', 'fat', 'total fat g', 'lipides g', 'lipides', 'matieres grasses g', 'fett']], ['fiber', ['fiber g', 'fiber', 'fibre', 'fibre g', 'fibres g', 'carbs fiber', 'carbs fiber g', 'fibers', 'fibers g']],
  ['sugar', ['sugars g', 'sugar g', 'sugar', 'sugars', 'sucres g', 'carbs sugar', 'carbs sugar g']], ['satFat', ['saturated fat g', 'saturated g', 'saturated fat', 'sat fat g', 'sat g', 'sat', 'fat saturated', 'fat saturated g', 'satures g']], ['na', ['sodium mg', 'sodium', 'sod mg', 'sod']],
]
function nutrientsOf(r: Row): Nutrients {
  const n: Nutrients = {}
  for (const [k, names] of COLS) { const v = num(pick(r, ...names)); if (v == null || v < 0) continue; if (k === 'na') n.salt = Math.round(v * 2.5) / 1000; else if (k === 'kj') { if (n.energy == null) n.energy = Math.round(v / 4.184) } else n[k] = v }
  return n
}
const gramsOf = (amount: string | undefined, unit: string | undefined) => { const q = num(amount), u = plain(unit ?? ''); if (q == null || q <= 0 || !u) { const m = /(\d+(?:[.,]\d+)?)\s*(g|gr|grams?|grammes?|ml|milliliters?)\b/i.exec(`${amount ?? ''} ${unit ?? ''}`); return m ? num(m[1]) : undefined } return /^(g|gr|grams?|grammes?|ml|milliliters?|millilitres?)$/.test(u) ? q : /^(oz|ounces?)$/.test(u) ? Math.round(q * 283.495) / 10 : undefined }
type FoodCols = { name: string[], meal: string[], brand?: string[], grams?: string[], amount?: string[], unit?: string[] }
const FOODS: FoodCols = { name: ['name', 'title', 'food name', 'food', 'food item', 'item', 'description', 'aliment', 'nom'], meal: ['meal', 'meal type', 'type', 'meal name', 'group', 'repas'], brand: ['brand', 'marque'], grams: ['amount in grams', 'grams', 'weight g', 'serving weight g', 'grammes'], amount: ['quantity', 'amount', 'quantite'], unit: ['units', 'unit', 'serving name', 'serving unit', 'unite'] }
function foodRows(rows: Row[], from: string, drop: (r: Row) => boolean = () => false): Preview {
  const records: Imported[] = []; let skipped = 0
  rows.forEach((r, i) => {
    if (drop(r)) return void skipped++
    const raw = pick(r, 'date', 'day', 'jour'), t = when(raw) ?? (raw && wordDate(raw) ? { date: wordDate(raw)! } : null), nutrients = nutrientsOf(r), name = pick(r, ...FOODS.name), meal = pick(r, ...FOODS.meal) ?? '', brand = pick(r, ...FOODS.brand!)
    if (!t || !name || nutrients.energy == null) return void skipped++
    const grams = num(pick(r, ...FOODS.grams!)) || gramsOf(pick(r, ...FOODS.amount!), pick(r, ...FOODS.unit!))
    records.push({ kind: 'diary', id: `imp-${hash(`${from}|${i}|${t.date}|${meal}|${name}|${nutrients.energy}`)}`, data: { date: t.date, slot: SLOT(meal), name: (brand && !name.includes(brand) ? `${name} (${brand})` : name).slice(0, 200), nutrients, ...(grams && grams < 50000 ? { grams } : {}) } })
  })
  return { from, records, counts: { diary: records.length }, skipped, unknownExercises: [] }
}
const MEAL = /^(breakfast|lunch|dinner|snacks?( other)?|supper|petit dejeuner|dejeuner|diner|collations?|en cas( autre)?|encas|autre|fruhstuck|mittagessen|abendessen)$/
/** FatSecret prints its diary as an outline: the day, then the meal, then each food, then sometimes its amount. */
function outline(all: string[][]): Preview | null {
  const at = all.findIndex(r => { const c = r.map(plain); return c.some(x => /^(cals?|calories|energie)\b/.test(x)) && c.some(x => /^prot/.test(x)) && c.some(x => /^(fat|lip|mat)/.test(x)) }); if (at < 0) return null
  const head = all[at]!.map(plain), records: Imported[] = []; let date = '', slot = '', skipped = 0, last: { grams?: number } | null = null, days = 0
  for (const [i, cells] of all.slice(at + 1).entries()) {
    const first = (cells[0] ?? '').trim(), p = plain(first); if (!first) continue
    const d = wordDate(first) ?? (/\d{4}/.test(first) && first.length < 24 ? when(first)?.date ?? null : null)
    if (d) { date = d; days++; slot = ''; last = null; continue }
    if (MEAL.test(p)) { slot = first; last = null; continue }
    if (/^(total|totaux|average|moyenne)\b/.test(p)) continue
    const n = nutrientsOf(Object.fromEntries(head.map((h, k) => [h, (cells[k] ?? '').trim()]).slice(1)))
    if (n.energy == null) { const g = gramsOf(first, ''); if (last && g) last.grams = g; continue }
    if (!date || !slot) { skipped++; continue }
    const data: { date: string, slot: string, name: string, nutrients: Nutrients, grams?: number } = { date, slot: SLOT(slot), name: first.slice(0, 200), nutrients: n }; last = data; records.push({ kind: 'diary', id: `imp-${hash(`fatsecret|${i}|${date}|${slot}|${first}|${n.energy}`)}`, data })
  }
  return days && records.length ? { from: 'FatSecret', records, counts: { diary: records.length }, skipped, unknownExercises: [] } : null
}
const seconds = (s: string | undefined) => { const p = (s ?? '').split(':').map(Number); return s && p.every(Number.isFinite) ? p.reduce((a, b) => a * 60 + b, 0) : 0 }
const KM: Record<string, number> = { km: 1, m: 0.001, mi: 1.609344, miles: 1.609344, mile: 1.609344, ft: 0.0003048, yd: 0.0009144, cm: 0.00001 }
function fitNotes(rows: Row[], unit: 'kg' | 'lb'): Preview {
  const cats = new Map<string, Set<string>>(); for (const r of rows) { const s = cats.get(r.date ?? '') ?? new Set(); if (r.category) s.add(r.category); cats.set(r.date ?? '', s) }
  const p = workouts(rows.map((r): Row => {
    const w = pick(r, 'weight kgs', 'weight kg', 'weight lbs', 'weight lb', 'weight') ?? '', isLb = r['weight lbs'] != null || r['weight lb'] != null || /lb/i.test(r['weight unit'] ?? '') || (r['weight kgs'] == null && r['weight kg'] == null && !r['weight unit'] && unit === 'lb'), km = num(r.distance)
    return { date: r.date ?? '', 'workout name': [...cats.get(r.date ?? '') ?? []].slice(0, 3).join(', ') || 'FitNotes', 'exercise name': r.exercise ?? '', ...(w ? { [isLb ? 'weight lbs' : 'weight kg']: w } : {}), reps: r.reps ?? '', 'duration seconds': String(seconds(r.time) || ''), 'distance km': km ? String(km * (KM[(r['distance unit'] ?? 'km').toLowerCase()] ?? 1)) : '' }
  }), false)
  return { ...p, from: 'FitNotes' }
}
/** Body measurements exported by FitNotes: one line per value. */
function fitNotesBody(rows: Row[]): Preview {
  const records: Imported[] = []; let skipped = 0
  for (const r of rows) { const t = when(r.date), v = num(r.value), m = plain(r.measurement ?? ''), kg = v != null ? v * (/lb/i.test(r.unit ?? '') ? lb : 1) : 0; if (!t || v == null) { skipped++; continue } if (/body ?weight|^weight/.test(m) && kg >= 20 && kg <= 500) records.push({ kind: 'weight', id: `imp-${hash(`${r.date}|${v}`)}`, data: { date: t.date, kg: Math.round(kg * 100) / 100, source: 'import' } }); else if (/fat/.test(m) && v < 100) records.push({ kind: 'measurement', id: `imp-${hash(`fat|${r.date}|${v}`)}`, data: { date: t.date, values: { bodyFat: v } } }); else skipped++ }
  return { from: 'FitNotes', records, counts: countOf(records), skipped, unknownExercises: [] }
}
export const countOf = (l: Imported[]) => { const c: Record<string, number> = {}; for (const r of l) c[r.kind] = (c[r.kind] ?? 0) + 1; return c }
/** One page of the Hevy API, in the same shape as its CSV export. */
export function hevyRows(list: any[]): Row[] {
  const local = (iso: string) => { const d = new Date(iso), p = (n: number) => String(n).padStart(2, '0'); return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}` }, s = (v: unknown) => v == null ? '' : String(v)
  return list.flatMap(w => (w.exercises ?? []).flatMap((e: any) => (e.sets ?? []).map((x: any): Row => ({ title: s(w.title), 'start time': local(s(w.start_time)), 'end time': local(s(w.end_time)), 'exercise title': s(e.title), 'set type': s(x.type ?? x.set_type), 'weight kg': s(x.weight_kg), reps: s(x.reps), 'distance km': x.distance_meters ? String(x.distance_meters / 1000) : '', 'duration seconds': s(x.duration_seconds), rpe: s(x.rpe) }))))
}
export const fromHevy = (list: any[]): Review => sure({ ...workouts(hevyRows(list), true), from: 'Hevy' })
const sure = (p: Preview): Review => ({ ...p, doubt: [], monthFirst: false, unit: 'kg' })

/** Any supported file. A table it does not know throws `unknown`: `columnsOf` and `readMapped` then let the person name the columns. */
export function readAny(name: string, text: string, o: ReadOptions = {}): Review {
  if (/^\s*[{[]/.test(text)) return sure(readImport(name, text))
  let rows = csv(text); const h = Object.keys(rows[0] ?? {}), has = (...k: string[]) => k.every(x => h.includes(x)), dateCol = h.filter(k => /^(date|day|jour|start time|end time|time)$/.test(k))
  const values = rows.flatMap(r => dateCol.map(k => r[k] ?? '')), said = monthFirst(values), loseIt = has('name', 'calories') && (has('deleted') || has('quantity', 'units')), slashed = values.some(v => SLASH.test(v)), mf = o.monthFirst ?? said ?? (loseIt || (has('deleted') && has('weight')))
  const doubt: Review['doubt'] = slashed && said == null ? ['dates'] : []
  // Everything downstream reads ISO, or day first: only month-first dates have to be turned around.
  if (slashed) rows = rows.map(r => ({ ...r, ...Object.fromEntries(dateCol.map(k => [k, (r[k] ?? '').replace(SLASH, (all, a: string, b: string, y: string) => { if (!mf && y.length === 4) return all; const [m, d] = mf ? [a, b] : [b, a]; return `${y.length === 2 ? `20${y}` : y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}` })])) }))
  const done = (p: Preview, unit: 'kg' | 'lb' = 'kg'): Review => ({ ...p, doubt, monthFirst: mf, unit })
  if (has('exercise', 'category') && (has('reps') || has('time'))) { const known = h.some(k => /^weight (kg|lb)/.test(k)) || has('weight unit'), unit = o.unit ?? 'kg'; if (!known) doubt.push('unit'); return done(fitNotes(rows, unit), unit) }
  if (has('measurement', 'value')) return done(fitNotesBody(rows))
  if (loseIt) return done(foodRows(rows, 'Lose It', r => /^(true|1|yes)$/i.test(r.deleted ?? '') || /exercise/i.test(pick(r, 'type', 'meal') ?? '')))
  if (has('meal type') || (has('title') && h.some(k => /^calories|^kcal/.test(k)))) return done(foodRows(rows, 'Lifesum'))
  const bare = !h.some(k => /weight (kg|lb)/.test(k)) && h.find(k => /^(weight|poids|body weight|bodyweight)$/.test(k)), d = h.find(k => /^(date|day|jour|time)/.test(k))
  if (bare && d && !has('exercise name') && !has('exercise title') && !nutrientsColumn(h)) {
    doubt.push('unit'); const unit = o.unit ?? (has('deleted') ? 'lb' : 'kg'), kept = rows.filter(r => !/^(true|1)$/i.test(r.deleted ?? '')), p = readRows(name, kept.map(r => ({ date: r[d] ?? '', [unit === 'lb' ? 'weight lb' : 'weight kg']: r[bare] ?? '' })))
    return done({ ...p, from: has('deleted') ? 'Lose It' : 'CSV', skipped: p.skipped + rows.length - kept.length }, unit)
  }
  if (!nutrientsColumn(h) || !d) { const p = outline(csvRows(text)); if (p) return { ...p, doubt: [], monthFirst: false, unit: 'kg' } }
  if (d && nutrientsColumn(h) && !has('food name') && pick(Object.fromEntries(h.map(k => [k, k])), ...FOODS.name)) return done(foodRows(rows, /fatsecret/i.test(name) ? 'FatSecret' : 'CSV'))
  return done(readRows(name, rows))
}
const nutrientsColumn = (h: string[]) => COLS[0]![1].some(k => h.includes(k))

export const FIELDS = ['date', 'name', 'meal', 'grams', 'energy', 'protein', 'carbs', 'fat', 'weight'] as const
export type Mapping = Partial<Record<typeof FIELDS[number], string>>
/** Columns of a table nobody recognised, with a guess for each. */
export function columnsOf(text: string): { columns: string[], sample: Row, guess: Mapping } | null {
  const rows = csv(text), columns = Object.keys(rows[0] ?? {}).filter(Boolean); if (columns.length < 2 || !rows.length) return null
  const like: Record<typeof FIELDS[number], RegExp> = { date: /date|day|jour|datum|fecha/, name: /name|food|aliment|nom|item|title|product|produit/, meal: /meal|repas|type/, grams: /gram|(^| )g$|poids g|quantit/, energy: /cal|energ/, protein: /prot|eiw/, carbs: /carb|gluc|kohl/, fat: /fat|lip|gras|fett/, weight: /weight|poids|gewicht/ }, guess: Mapping = {}
  for (const f of FIELDS) { const c = columns.find(x => like[f].test(x) && !Object.values(guess).includes(x)); if (c) guess[f] = c }
  return { columns, sample: rows[0]!, guess }
}
export function readMapped(text: string, m: Mapping, o: ReadOptions = {}): Review {
  const to: Record<string, string> = { date: 'date', name: 'name', meal: 'meal', grams: 'grams', energy: 'calories', protein: 'protein', carbs: 'carbs', fat: 'fat', weight: 'weight' }, rows = csv(text), used = FIELDS.filter(f => m[f] && (f !== 'weight' || !m.energy))
  const head = used.map(f => to[f]!), q = (s: string) => `"${s.replace(/"/g, '""')}"`
  return { ...readAny('table.csv', [head, ...rows.map(r => used.map(f => r[m[f]!] ?? ''))].map(r => r.map(q).join(',')).join('\n'), o), from: 'CSV' }
}
export type { Imported, Kind }
