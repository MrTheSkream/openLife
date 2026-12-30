// Reads what an AI chat answered about a meal: plain lines, a Markdown table, CSV or JSON, in French or English.
import type { Nutrients } from './schema.ts'
import { plain } from './foods.ts'
import { energyFromMacros } from './nutrition.ts'

export type AnswerItem = { name: string, grams?: number, nutrients: Nutrients }
const NAMES: Record<string, string> = {}
const KEYS: [keyof Nutrients | 'grams' | 'name' | 'sodiumMg' | 'kj', string][] = [
  ['name', 'name nom food aliment item title titre produit product plat dish ingredient description'], ['grams', 'grams gram grammes g weight poids quantity quantite amount masse portion ml weight_g grams_g'],
  ['energy', 'energy energie kcal calories calorie cal energy_kcal calories_kcal kcals energie_kcal'], ['kj', 'kj energy_kj energie_kj'], ['protein', 'protein proteins proteines proteine prot p protein_g proteines_g proteins_g'],
  ['carbs', 'carbs carb carbohydrates carbohydrate glucides glucide gluc c glucides_g carbs_g carbohydrates_g'], ['fat', 'fat fats lipides lipide lip matieres_grasses graisses l f fat_g lipides_g total_fat graisses_g'],
  ['fiber', 'fiber fibre fibers fibres fiber_g fibres_g fibre_g'], ['sugar', 'sugar sugars sucre sucres sugar_g sucres_g sugars_g dont_sucres of_which_sugars'], ['satFat', 'saturated_fat saturated saturates satures sat_fat satures_g acides_gras_satures saturated_fat_g graisses_saturees ags'],
  ['salt', 'salt sel salt_g sel_g'], ['sodiumMg', 'sodium sodium_mg'], ['alcohol', 'alcohol alcool alcohol_g alcool_g'], ['caffeineMg', 'caffeine cafeine caffeine_mg cafeine_mg'],
]
for (const [k, l] of KEYS) for (const w of l.split(' ')) NAMES[w] = k
const keyOf = (s: string) => { const p = plain(s).replace(/ /g, '_'); return NAMES[p] ?? NAMES[p.replace(/_(g|mg|kcal|gr|grammes)$/, '')] }
const NUM = String.raw`\d+(?:[   ]\d{3})*(?:[.,]\d+)?`
function number(v: unknown): number | undefined {
  if (typeof v === 'number') return Number.isFinite(v) && v >= 0 ? v : undefined
  const l = [...String(v ?? '').matchAll(new RegExp(NUM, 'g'))].slice(0, /\d\s*(?:-|–|à|to)\s*\d/.test(String(v)) ? 2 : 1).map(m => { const t = m[0].replace(/[   ]/g, ''); return parseFloat(/^\d{1,3},\d{3}$/.test(t) ? t.replace(',', '') : t.replace(',', '.')) })
  return l.length ? l.reduce((a, b) => a + b, 0) / l.length : undefined
}
const round = (n: number) => Math.round(n * 10) / 10
function make(raw: Partial<Record<string, unknown>>): AnswerItem | null {
  const name = String(raw.name ?? '').replace(/[*_`#]/g, '').trim(), n: Nutrients = {}
  for (const [k] of KEYS) if (k !== 'name' && k !== 'grams' && k !== 'sodiumMg' && k !== 'kj') { const v = number(raw[k]); if (v != null) n[k] = round(v) }
  const na = number(raw.sodiumMg), kj = number(raw.kj), grams = number(raw.grams)
  if (na != null && n.salt == null) n.salt = round(na * 2.5 / 1000)
  if (n.energy == null && kj != null) n.energy = Math.round(kj / 4.184)
  if (n.energy == null && (n.protein != null || n.carbs != null || n.fat != null)) n.energy = energyFromMacros(n)
  if (n.energy == null || n.energy > 20000) return null
  return { name: (name || '?').slice(0, 200), nutrients: n, ...(grams && grams < 20000 ? { grams: round(grams) } : {}) }
}
const TOTAL = /^(sous )?(total|totaux|somme|en tout|sum|overall)\b/
function fromJson(text: string): AnswerItem[] | null {
  const from = text.search(/[{[]/); if (from < 0) return null
  let j: unknown, ok = false
  for (let to = Math.max(text.lastIndexOf('}'), text.lastIndexOf(']')), i = 0; to > from && i < 40 && !ok; to = Math.max(text.lastIndexOf('}', to - 1), text.lastIndexOf(']', to - 1)), i++) try { j = JSON.parse(text.slice(from, to + 1)); ok = true } catch { /* shorter */ }
  if (!ok) return null
  const out: AnswerItem[] = []
  const walk = (x: unknown, depth: number): void => {
    if (depth > 6 || !x || typeof x !== 'object') return
    if (Array.isArray(x)) return x.forEach(y => walk(y, depth + 1))
    const o = x as Record<string, unknown>, lists = Object.values(o).filter(v => Array.isArray(v) && v.some(y => y && typeof y === 'object'))
    if (lists.length) return lists.forEach(l => walk(l, depth + 1))
    const raw: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(o)) if (v && typeof v === 'object' && !Array.isArray(v)) { for (const [k2, v2] of Object.entries(v)) { const t = keyOf(k2); if (t && t !== 'name' && t !== 'grams' && raw[t] == null) raw[t] = v2 } } else { const t = keyOf(k); if (t && raw[t] == null) raw[t] = v }
    if (raw.name != null && !TOTAL.test(plain(String(raw.name)))) { const i = make(raw); if (i) { out.push(i); return } }
    for (const v of Object.values(o)) walk(v, depth + 1)
  }
  walk(j, 0)
  return out.length ? out : null
}
function fromTable(text: string): AnswerItem[] | null {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
  for (let h = 0; h < lines.length - 1; h++) for (const sep of ['|', '\t', ';', ',']) {
    const cells = (l: string) => { const t = sep === '|' ? l.replace(/^\||\|$/g, '') : l; if (sep !== ',') return t.split(sep).map(c => c.trim().replace(/^"|"$/g, '')); return (t.match(/("([^"]|"")*"|[^,]*)(,|$)/g) ?? []).map(c => c.replace(/,$/, '').trim().replace(/^"|"$/g, '')).slice(0, 60) }
    const head = cells(lines[h]!).map(keyOf), known = new Set(head.filter(Boolean))
    if (known.size < 3 || !(known.has('energy') || known.has('kj')) || /\d/.test(lines[h]!.replace(/100\s*g/g, ''))) continue
    const out: AnswerItem[] = [], nameAt = head.indexOf('name') < 0 ? 0 : head.indexOf('name')
    for (const l of lines.slice(h + 1)) {
      const c = cells(l); if (/^[\s|:-]+$/.test(l)) continue; if (c.length < 3) { if (out.length) break; continue }
      const raw: Record<string, unknown> = {}; head.forEach((k, i) => { if (k && raw[k] == null) raw[k] = c[i] }); raw.name = c[nameAt]
      if (TOTAL.test(plain(String(raw.name ?? '')))) continue
      const x = make(raw); if (x) out.push(x)
    }
    if (out.length) return out
  }
  return null
}
const MACRO: [keyof Nutrients, string][] = [['protein', 'prot[ée]ines?|proteins?|prots?|p'], ['carbs', 'glucides?|gluc|carbohydrates?|carbs?|c|g'], ['fat', 'lipides?|lip|mati[èe]res grasses|graisses|fats?|l|f'], ['fiber', 'fibres?|fibers?'], ['sugar', 'sucres?|sugars?'], ['salt', 'sel|salt'], ['alcohol', 'alcool|alcohol']]
const LONG = (w: string) => w.split('|').filter(x => x.length > 2).join('|')
/** Numbers of one line, and where the first of them starts. */
function readLine(line: string): { raw: Record<string, unknown>, name: string } {
  const raw: Record<string, unknown> = {}, range = `(?:env\\.?|environ|about|~|≈)?\\s*${NUM}(?:\\s*(?:-|–|à)\\s*${NUM})?`; let rest = line, first = Infinity, end = 0
  const take = (k: string, re: RegExp) => { if (raw[k] != null) return; const m = re.exec(rest); if (!m) return; raw[k] = m[1]; first = Math.min(first, m.index); if (k === 'grams') end = m.index + m[0].length; rest = rest.slice(0, m.index) + '\u0001'.repeat(m[0].length) + rest.slice(m.index + m[0].length) }
  take('energy', new RegExp(`(?:(?:calories|[ée]nergie|energy)\\s*[:=]?\\s*)?(${range})\\s*(?:k?cals?\\b|calories?\\b)`, 'i')); take('energy', new RegExp(`(?:calories|[ée]nergie|energy)\\s*[:=]?\\s*(${range})`, 'i'))
  for (const [k, w] of MACRO) {
    take(k, new RegExp(`\\b(?:${LONG(w)})\\s*[:=]?\\s*(${range})\\s*g?(?:r|rammes?)?\\b`, 'i')); take(k, new RegExp(`(${range})\\s*g(?:r|rammes?)?\\s*(?:de |d['’]|of )?(?:${LONG(w)})(?![\\p{L}])`, 'iu'))
    const short = w.split('|').filter(x => x.length === 1).join('|'); if (short) take(k, new RegExp(`(?<![\\p{L}\\d])(?:${short})\\s*[:=]?\\s*(${range})\\s*g?(?![\\p{L}\\d])`, 'iu'))
  }
  const from = first; take('grams', new RegExp(`(${range})\\s*(?:g|gr|grammes?|ml)(?![\\p{L}])`, 'iu'))
  const clean = (s: string) => s.replace(/\u0001+/g, ' ').replace(/[*_`#]/g, '').replace(/^[\s\-•·–—>+]+|^\d+[.)]\s+/g, '').replace(/[\s:;,(|–—=~≈-]+$/g, '').trim()
  let name = clean(line.slice(0, Math.min(first, from)))
  if (!name && end) { const after = rest.slice(end), stop = after.indexOf('\u0001'); name = clean((stop < 0 ? after : after.slice(0, stop)).replace(/^[\s)]*(de |d['’]|of )?/i, '')) }
  return { raw, name }
}
const LABEL = /^(calories?|energie|energy|kcal|apport|valeurs?( nutritionnelles?)?|macros?|nutrition|quantite|poids|portion|weight|amount|environ|estimation|dont)?$/
function fromLines(text: string): AnswerItem[] {
  const out: AnswerItem[] = []; let title = '', cur: Record<string, unknown> | null = null, total: Record<string, unknown> | null = null
  const close = () => { if (cur) { const i = make(cur); if (i && i.name !== '?') out.push(i) } cur = null }
  for (const l of text.split(/\r?\n/)) {
    if (!l.trim()) continue
    const { raw, name } = readLine(l), p = plain(name), has = Object.keys(raw).length > 0
    if (!has) { close(); title = l.replace(/[*_`#]/g, '').replace(/^[\s\-•·>+]+|^\s*\d+[.)]\s+/, '').replace(/[\s:]+$/, '').trim(); continue }
    if (TOTAL.test(p)) { close(); total = raw; title = 'Total'; continue }
    if (LABEL.test(p)) { if (TOTAL.test(plain(title))) { total = Object.assign({}, total, raw); continue } cur = Object.assign({ name: title }, cur, raw); continue }
    if (raw.energy == null && raw.protein == null && raw.carbs == null && raw.fat == null) { close(); title = name; cur = { name, ...raw }; continue }
    close(); title = name; cur = { name, ...raw }
  }
  close()
  if (!out.length && total) { const i = make(Object.assign({}, total, { name: 'Total' })); if (i) out.push(i) }
  return out
}
export function readAnswer(text: string): AnswerItem[] { const t = text.slice(0, 100000); return (fromJson(t) ?? fromTable(t) ?? fromLines(t)).slice(0, 60) }

/** Words to paste in any AI chat along with a photo or a description. */
export const chatPrompt = (lang: 'fr' | 'en', meal = '') => lang === 'fr'
  ? `Estime ce repas${meal.trim() ? ` : ${meal.trim()}` : ' (photo jointe, ou décrit ci-dessous)'}.\nCompte chaque aliment séparément, avec l’huile et les sauces. Réponds seulement avec ce JSON, sans phrase autour :\n[{"name": "nom de l’aliment", "grams": 150, "kcal": 248, "protein": 46, "carbs": 0, "fat": 5, "fiber": 0, "sugar": 0, "salt": 0.2}]\nLes valeurs sont pour la quantité mangée, pas pour 100 g. Mets null si tu ne sais pas.`
  : `Estimate this meal${meal.trim() ? `: ${meal.trim()}` : ' (photo attached, or described below)'}.\nCount each food separately, with oil and sauces. Answer only with this JSON, no words around it:\n[{"name": "food name", "grams": 150, "kcal": 248, "protein": 46, "carbs": 0, "fat": 5, "fiber": 0, "sugar": 0, "salt": 0.2}]\nValues are for the amount eaten, not per 100 g. Use null when you do not know.`
