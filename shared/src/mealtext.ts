// A meal in plain words, typed or dictated, cut into foods with their amounts. French and English, no AI involved.
import { plain } from './foods.ts'
import type { Food } from './schema.ts'

export const MEASURES = ['cup', 'glass', 'bowl', 'plate', 'slice', 'handful', 'pot', 'square', 'tbsp', 'tsp', 'can', 'bottle', 'pint', 'pinch', 'knob', 'drizzle', 'scoop', 'portion'] as const
export type Measure = typeof MEASURES[number]
export type Phrase = { text: string, query: string, grams?: number, count?: number, measure?: Measure, size?: 'small' | 'large' }

/** Grams, or millilitres, in one unit. */
const UNITS: Record<string, number> = {}
for (const [k, v] of Object.entries({ 'g gr gramme grammes gram grams': 1, 'mg milligramme milligrammes milligram milligrams': 0.001, 'kg kilo kilos kilogramme kilogrammes kilogram kilograms': 1000, 'ml millilitre millilitres milliliter milliliters': 1, 'cl centilitre centilitres centiliter centiliters': 10, 'dl decilitre decilitres deciliter deciliters': 100, 'l litre litres liter liters': 1000, 'oz ounce ounces once onces': 28.35, 'lb lbs pound pounds': 453.6, 'livre livres': 500 })) for (const w of k.split(' ')) UNITS[w] = v
const WORDS: Record<string, Measure> = {}
for (const [k, v] of Object.entries({ 'tasse tasses cup cups mug mugs': 'cup', 'verre verres glass glasses': 'glass', 'bol bols bowl bowls': 'bowl', 'assiette assiettes plate plates plateful': 'plate', 'tranche tranches slice slices rondelle rondelles': 'slice', 'poignee poignees handful handfuls': 'handful', 'pot pots': 'pot', 'carre carres square squares': 'square', 'tablespoon tablespoons tbsp tbsps': 'tbsp', 'teaspoon teaspoons tsp tsps': 'tsp', 'canette canettes can cans': 'can', 'bouteille bouteilles bottle bottles': 'bottle', 'pinte pintes pint pints': 'pint', 'pincee pincees pinch pinches': 'pinch', 'dose doses scoop scoops boule boules': 'scoop', 'part parts portion portions serving servings morceau morceaux piece pieces': 'portion' })) for (const w of k.split(' ')) WORDS[w] = v as Measure
/** What a measure weighs when the food does not say: [solid, drink]. */
const WEIGHS: Record<Measure, [number, number]> = { cup: [150, 240], glass: [150, 200], bowl: [250, 300], plate: [250, 250], slice: [30, 30], handful: [30, 30], pot: [125, 125], square: [8, 8], tbsp: [12, 15], tsp: [5, 5], can: [330, 330], bottle: [500, 500], pint: [500, 500], pinch: [0.5, 0.5], knob: [10, 10], drizzle: [8, 8], scoop: [30, 30], portion: [100, 200] }
const NAMED: Partial<Record<Measure, RegExp>> = { cup: /tasse|cup/, glass: /verre|glass/, bowl: /\bbol\b|bowl/, plate: /assiette|plate/, slice: /tranche|slice/, handful: /poign|handful/, pot: /\bpot\b/, square: /carre|square/, tbsp: /soupe|tbsp|tablespoon/, tsp: /c a cafe|cuill\w* a cafe|tsp|teaspoon/, can: /canette|\bcan\b/, bottle: /bouteille|bottle/, scoop: /dose|scoop|boule/ }

const ONES: Record<string, number> = { zero: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, one: 1, two: 2, three: 3, four: 4, five: 5, seven: 7, eight: 8, nine: 9 }
const TEENS: Record<string, number> = { dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 }
const TENS: Record<string, number> = { vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, septante: 70, huitante: 80, octante: 80, nonante: 90, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 }
const GLYPH: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 }
const PART: Record<string, number> = { demi: 0.5, demie: 0.5, demis: 0.5, half: 0.5, halves: 0.5, quart: 0.25, quarts: 0.25, quarter: 0.25, quarters: 0.25, tiers: 1 / 3, third: 1 / 3, thirds: 1 / 3 }
/** Words that begin like an amount and are the name of a food: demi-écrémé, quatre-quarts, mille-feuille, pizza 4 fromages. */
const NOT_HALF = /^(ecreme|sel|glace)/, NOT_COUNT = /^(fromages?|cheeses?|epices?|saisons?|seasons?|feuilles?|heures?|h|oclock|am|pm|juin|up|legumes)$/
const NOT_SMALL = /^(suisses?|pois|beurres?|pains?|fours?|sale|salee|dejeuner|epeautre|lait|sel)$/
const FILLER = new Set('j je ai as a l ve have had ate eaten eat drank drunk drink mange manger pris prendre bu boire avale goute grignote ce cette matin midi soir apres hier aujourd hui pour au aux chez de d du des le la les the some of i we on this that morning evening tonight today yesterday for breakfast lunch dinner snack dejeuner diner gouter collation euh heu um uh alors donc bon so well aussi also my mon ma mes me m il y avait c etait it was in peu bit little'.split(' '))
const TRAIL = new Set('de d du des of on sur dans in a au et and avec with puis then plus le la les'.split(' '))

type T = { s: string, raw: string, a: number, b: number }
type Amount = { k: 'q', a: number, b: number, v: number, unit?: number | undefined, measure?: Measure | undefined, size?: Phrase['size'], of: boolean, paren: boolean }
type Piece = Amount | { k: 'w', a: number, b: number, s: string } | { k: 'cut' }

function lex(text: string): T[] {
  const out: T[] = []
  for (const m of text.matchAll(/\d+(?:[.,]\d+)?|\p{L}[\p{L}\p{M}\d]*|[^\s]|\n/gu)) out.push({ raw: m[0], s: /^\d/.test(m[0]) ? m[0].replace(',', '.') : plain(m[0]), a: m.index, b: m.index + m[0].length })
  return out
}
/** "quatre séries de dix" with its numbers in figures, the way a phone does not always write them. Names keep theirs: "à quatre pattes". */
export function figures(text: string): string {
  const t = lex(text); let out = '', from = 0
  for (let i = 0; i < t.length; i++) {
    if (digits(t[i]) || !/^\p{L}/u.test(t[i]!.raw) || /^(?:un|une|one|a|an|demie?s?|half|quarts?|tiers)$/.test(t[i]!.s)) continue
    const n = number(t, i); if (!n || n.j <= i) continue
    if (!/^(?:pattes|bras|jambes?|mains?|temps|appuis|points?|arms?|legs?|hands?|fours)$/.test(t[n.j]?.s ?? '')) { out += text.slice(from, t[i]!.a) + String(n.v).replace('.', ','); from = t[n.j - 1]!.b }
    i = n.j - 1
  }
  return out + text.slice(from)
}
const digits = (t: T | undefined) => !!t && /^\d/.test(t.raw)
/** The number that starts at `i`, in figures or in words, and where it ends. */
function number(t: T[], i: number, lang?: 'fr' | 'en'): { v: number, j: number } | null {
  const at = (k: number) => t[k]?.raw === '-' ? k + 1 : k, w = (k: number) => t[at(k)]?.s ?? ''
  let j = i, v = 0
  const frac = (k: number): number | null => { const p = PART[w(k)]; return p != null && !NOT_HALF.test(w(at(k) + 1)) ? p : null }
  if (GLYPH[t[i]!.raw]) return { v: GLYPH[t[i]!.raw]!, j: i + 1 }
  if (digits(t[i])) {
    if (t[i + 1]?.raw === '%' || t[i + 1]?.raw === '°') return null
    if (t[i + 1]?.raw === '/' && digits(t[i + 2]) && +t[i + 2]!.s > 0) { if (NOT_HALF.test(w(i + 3))) return null; return { v: +t[i]!.s / +t[i + 2]!.s, j: i + 3 } }
    v = +t[i]!.s; j = i + 1
    if (GLYPH[t[j]?.raw ?? '']) return { v: v + GLYPH[t[j]!.raw]!, j: j + 1 }
    if (digits(t[j]) && t[j + 1]?.raw === '/' && digits(t[j + 2])) return { v: v + +t[j]!.s / +t[j + 2]!.s, j: j + 3 }
  } else {
    const s = t[i]!.s, raw = t[i]!.raw.toLowerCase()
    if (/^(la|the)$/.test(s) && w(i + 1) === 'moitie') { return { v: 0.5, j: i + 2 } }
    if (s === 'moitie') return { v: 0.5, j: i + 1 }
    if (s === 'half' || /^demie?$/.test(s)) { const p = frac(i); if (p == null) return null; j = i + 1; if (/^(a|an)$/.test(w(j))) j = at(j) + 1; if (/^(dozen|douzaine)$/.test(w(j))) return { v: 6, j: at(j) + 1 }; return { v: p, j } }
    // A bare "a" is English: "à la vanille" and "pain a l'ail" are not amounts.
    if (/^an?$/.test(raw)) { if (lang === 'fr' && i > 0 && t[i - 1]!.raw !== '\n' && !/^(and|with)$/.test(t[i - 1]!.s) || /^(la|l|le|cheval)$/.test(w(i + 1))) return null; const p = frac(i + 1); if (p != null) return { v: p, j: at(i + 1) + 1 }; j = i + 1; v = 1; if (/^(dozen|couple)$/.test(w(j))) return { v: w(j) === 'dozen' ? 12 : 2, j: j + 1 }; if (w(j) === 'hundred') j = i + 1; else if (/^(few|bit|little|lot)$/.test(w(j))) return null; else return { v, j } }
    {
      const p = /^une?$|^one$/.test(s) ? frac(i + 1) : null
      if (/^une$/.test(s) && w(i + 1) === 'moitie') return { v: 0.5, j: i + 2 }
      if (p != null) { j = at(i + 1) + 1; if (/^douzaine$/.test(w(j))) return { v: 6, j: at(j) + 1 }; return { v: p, j } }
      if (/^une?$/.test(s) && /^(douzaine|dizaine|quinzaine)$/.test(w(i + 1))) return { v: { douzaine: 12, dizaine: 10, quinzaine: 15 }[w(i + 1)]!, j: i + 2 }
      if (/^une?$/.test(s) && w(i + 1) === 'peu') return null
      let cur = 0, total = 0, any = false
      for (;;) {
        const k = any ? at(j) : j, x = t[k]?.s ?? '', y = /^(et|and)$/.test(x) && any ? k + 1 : k, z = t[y]?.s ?? '', linked = y !== k
        if (linked && x === 'and' && !(cur % 100 === 0 && cur > 0 && (ONES[z] != null || TEENS[z] != null || TENS[z] != null) && z !== 'one')) break
        if (linked && x === 'et' && !(cur % 100 >= 20 && cur % 10 === 0 && /^(une?|onze)$/.test(z))) break
        const low = cur % 100
        if (/^vingts?$/.test(z) && low === 4) { cur += 76 }
        else if (/^(cents?|hundred)$/.test(z) && cur < 100 && (cur > 0 || z !== 'cents')) { cur = (cur || 1) * 100 }
        else if (/^(mille|thousand)$/.test(z) && !total) { if (/^feuilles?$/.test(w(y + 1))) break; total = (cur || 1) * 1000; cur = 0 }
        else if (TENS[z] != null && low === 0) cur += TENS[z]!
        else if (TEENS[z] != null && (low === 0 || ((low === 60 || low === 80) && TEENS[z]! <= 16))) cur += TEENS[z]!
        else if (ONES[z] != null && (low === 0 ? !any || cur >= 100 || total > 0 : low >= 20 && low % 10 === 0 || ((low === 10 || low === 70 || low === 90) && ONES[z]! >= 7 && /^(sept|huit|neuf)$/.test(z)))) { if (any && !linked && /^une?$/.test(z) && low !== 80) break; cur += ONES[z]! }
        else break
        any = true; j = y + 1
      }
      if (!any) return null
      v = total + cur
      if (v === 1 && /^(dozen|douzaine)$/.test(w(j))) return { v: 12, j: j + 1 }
    }
  }
  if (/^(virgule|point)$/.test(w(j))) { const d = t[at(j) + 1] && number(t, at(j) + 1, lang); if (d && Number.isInteger(d.v) && d.v < 1000) { v += d.v / 10 ** String(d.v).length; j = d.j } }
  // "trois quarts", "two thirds"; "quatre quarts" is a cake.
  const p = PART[w(j)]; if (p != null && p < 0.5 && v * p < 1 && Number.isInteger(v)) return { v: v * p, j: at(j) + 1 }
  const h = half(t, j); if (h) { v += h.v; j = h.j }
  return NOT_COUNT.test(w(j)) || (v === 4 && /^quarts?$/.test(w(j))) ? null : { v, j }
}
/** "et demi", "and a half", "et quart", after a number or after its unit. */
function half(t: T[], j: number): { v: number, j: number } | null {
  const s = t[j]?.s, a = t[j + 1]?.s ?? '', b = t[j + 2]?.s ?? ''
  if (s === 'et') { if (/^(demie?|quart)$/.test(a) && !NOT_HALF.test(b)) return { v: PART[a]!, j: j + 2 }; if (a === 'un' && b === 'quart') return { v: 0.25, j: j + 3 }; if (a === 'trois' && /^quarts?$/.test(b)) return { v: 0.75, j: j + 3 } }
  if (s === 'and' && a === 'a' && /^(half|quarter|third)$/.test(b)) return { v: PART[b]!, j: j + 3 }
  if (s === 'and' && a === 'three' && b === 'quarters') return { v: 0.75, j: j + 3 }
  return null
}
/** What follows a number: a unit, a measure, a size, then "de" or "of". */
function amount(t: T[], i: number, v: number, a: number, paren: boolean): { q: Amount, j: number } {
  let j = t[i]?.raw === '-' ? i + 1 : i, unit: number | undefined, measure: Measure | undefined, size: Phrase['size']; const w = (k: number) => t[k]?.s ?? ''
  const big = /^(petite?s?|small|little|grande?s?|gros|grosses?|large|big|bonnes?)$/.test(w(j)) && !NOT_SMALL.test(w(t[j + 1]?.raw === '-' ? j + 2 : j + 1)) ? /^(pet|sm|li)/.test(w(j)) ? 'small' as const : 'large' as const : undefined
  if (big) { size = big; j++ }
  if (/^(fl|fluid)$/.test(w(j)) && /^(oz|ounces?)$/.test(w(j + 1) || w(j + 2))) { unit = 29.57; j += w(j + 1) ? 2 : 3 }
  else if (UNITS[w(j)] != null && !(w(j) === 'l' && /^['’]$/.test(t[j + 1]?.raw ?? '')) && !size) { unit = UNITS[w(j)]; j++ }
  else if (/^cuill(ere|er)s?$/.test(w(j))) { j++; if (w(j) === 'a') j++; const k = w(j); if (/^(soupe|s)$/.test(k)) { measure = 'tbsp'; j++ } else if (/^(cafe|the|c)$/.test(k)) { measure = 'tsp'; j++ } else measure = 'tbsp' }
  else if (w(j) === 'c' && (w(j + 1) === 'a' || w(j + 2) === 'a')) { const k = w(j + 1) === 'a' ? j + 2 : j + 3; if (/^(soupe|s|cafe|c)$/.test(w(k))) { measure = /^s/.test(w(k)) ? 'tbsp' : 'tsp'; j = k + 1; if (t[j]?.raw === '.') j++ } }
  else if (/^(cas|cs)$/.test(w(j))) { measure = 'tbsp'; j++ } else if (/^cac$/.test(w(j))) { measure = 'tsp'; j++ }
  else if (/^(noix|knob)$/.test(w(j)) && /^(de|d|of)$/.test(w(j + 1)) && /^(beurre|margarine|creme|butter)/.test(w(j + 2))) { measure = 'knob'; j++ }
  else if (/^(filet|drizzle|splash)$/.test(w(j)) && /^(de?|of)$/.test(w(j + 1)) && /^(huile|citron|vinaigre|miel|creme|oil|olive|vinegar|honey|lemon|milk|lait|jus)/.test(w(/^['’]$/.test(t[j + 2]?.raw ?? '') ? j + 3 : j + 2))) { measure = 'drizzle'; j++ }
  else if (WORDS[w(j)]) { measure = WORDS[w(j)]; j++ }
  if (unit != null || measure) { const h = half(t, j); if (h) { v += h.v; j = h.j } }
  const b = t[j - 1]!.b, of = /^(de|d|du|des|of)$/.test(w(j)); if (of) { j++; if (/^['’]$/.test(t[j]?.raw ?? '')) j++ }
  return { q: { k: 'q', a, b, v, unit, measure, size, of, paren }, j }
}
function pieces(text: string, lang?: 'fr' | 'en'): Piece[] {
  const t = lex(text), out: Piece[] = []; let open = false
  for (let i = 0; i < t.length;) {
    const x = t[i]!
    if (x.raw === '(' || x.raw === ')') { open = x.raw === '('; i++; continue }
    // "une pizza et demie": the half belongs to what was just said.
    const h = half(t, i), last = h && out.findLast(p => p.k !== 'w'); if (h && last?.k === 'q' && (h.j >= t.length || !t[h.j]!.s || /^(et|and|avec|with|puis|then)$/.test(t[h.j]!.s))) { last.v += h.v; i = h.j; continue }
    if (/^([,;\n+&/.!?:•]|et|and|avec|with|puis|ensuite|then)$/.test(/^\p{L}/u.test(x.raw) ? x.s : x.raw)) { out.push({ k: 'cut' }); i++; continue }
    if (/^(fois|x|×)$/.test(x.s || x.raw) && out.at(-1)?.k === 'q') { i++; continue }
    const n = number(t, i, lang)
    if (n && n.v > 0) { const { q, j } = amount(t, n.j, n.v, x.a, open); if (x.s !== 'a' || q.unit != null || q.measure || j < t.length) { out.push(q); i = j; continue } }
    if (digits(x) && t[i + 1]?.raw === '/' && digits(t[i + 2])) { for (const y of t.slice(i, i + 3)) out.push({ k: 'w', a: y.a, b: y.b, s: y.s || 'n' }); i += 3; continue }
    // "un peu de beurre", "a bit of": no amount said, and nothing to look up in those words.
    if (/^(un|a)$/.test(x.s) && /^(peu|bit|little|few)$/.test(t[i + 1]?.s ?? '')) { i += 2; if (/^(de|d|of)$/.test(t[i]?.s ?? '')) { i++; if (/^['’]$/.test(t[i]?.raw ?? '')) i++ } out.push({ k: 'cut' }); continue }
    if (x.s === 'plus' && out.length && t[i + 1] && number(t, i + 1, lang)) { out.push({ k: 'cut' }); i++; continue }
    out.push({ k: 'w', a: x.a, b: x.b, s: x.s }); i++
  }
  return out
}
/** "2 œufs, cent cinquante grammes de riz et une demi courgette" becomes three things to look up. Commas are not needed. */
export function parseMeal(text: string, lang?: 'fr' | 'en'): Phrase[] {
  const l = pieces(text, lang), out: Phrase[] = []
  let q: Amount | null = null, words: { a: number, b: number, s: string, i: number }[] = [], closed = false, end = 0
  // "Thé" is not "the", and in French neither is "the".
  const filler = (w: { a: number, b: number, s: string }) => FILLER.has(w.s) && !(w.s === 'the' && (lang === 'fr' || /é/i.test(text.slice(w.a, w.b))))
  const flush = () => {
    let w = words; const a = Math.min(q?.a ?? Infinity, words[0]?.a ?? Infinity), raw = text.slice(a, end).trim(), wasQ = q
    while (w.length && (!w[0]!.s || filler(w[0]!) || (w[0]!.s === 'petit' && w[1]?.s === 'dejeuner'))) w = w.slice(1)
    while (w.length && (!w.at(-1)!.s && text.slice(w.at(-1)!.a, w.at(-1)!.b) !== '%' || TRAIL.has(w.at(-1)!.s))) w = w.slice(0, -1)
    const query = w.map((x, k) => (k && w[k - 1]!.i === x.i - 1 ? text.slice(w[k - 1]!.b, x.a) : k ? ' ' : '') + text.slice(x.a, x.b)).join('').replace(/\s+/g, ' ').trim()
    if (query && /[\p{L}]/u.test(query)) out.push({ text: raw, query, ...(!wasQ ? {} : wasQ.unit != null ? { grams: Math.round(wasQ.v * wasQ.unit * 100) / 100 } : { count: Math.round(wasQ.v * 1000) / 1000, ...(wasQ.measure ? { measure: wasQ.measure } : {}), ...(wasQ.size ? { size: wasQ.size } : {}) }) })
    q = null; words = []; closed = false
  }
  l.forEach((x, i) => {
    if (x.k === 'cut') return flush()
    if (x.k === 'w') { if (closed) flush(); words.push({ ...x, i }); end = x.b; return }
    const named = words.some(w => w.s && !filler(w)), next = l[i + 1]?.k === 'w', bare = !!q && q.unit == null
    if (!named) {
      // "2 pots de 125 g", "a 200 gram steak": the first number counts, the second one weighs.
      if (q && bare && x.unit != null) q = { ...x, a: q.a, v: x.v * q.v }
      else if (!q || x.unit != null || x.measure) { q = { ...x, a: q?.a ?? x.a, v: q && bare && !q.measure && x.measure ? q.v * x.v : x.v }; words = [] }
      end = x.b; return
    }
    if (x.unit != null) {
      if (q && bare && !x.paren && /^(de|d|of)$/.test(words.at(-1)!.s)) { q = { ...x, a: q.a, v: x.v * q.v }; closed = true; end = x.b }
      else if (q ? bare && (x.paren || !next) : !(x.of && next)) { q = { ...x, a: q?.a ?? words[0]!.a }; closed = !x.paren; end = x.b }
      else { flush(); q = x; end = x.b }
      return
    }
    // A number at the end is part of the name ("oméga 3"), or how many when nothing else says it.
    if (!next && !x.measure) { if (!q && x.v !== 1) { words.push({ a: x.a, b: x.b, s: 'n', i }); end = x.b } return }
    if (!next && x.measure && !q) { q = x; closed = true; end = x.b; return }
    flush(); q = x; end = x.b
  })
  flush()
  return out
}
/** One of them, for small things people count; without the stone or the shell. */
const ONE: [RegExp, number][] = [[/^(amande|noisette|almond|hazelnut|cacahuete|pistache|peanut|pistachio)/, 1.2], [/^(noix de cajou|cashew)/, 1.6], [/^(noix\b|walnut)/, 5], [/^(olive)/, 4], [/^(crevette|shrimp|prawn)/, 9], [/^(fraise|strawberr)/, 12], [/^(framboise|raspberr)/, 4], [/^(myrtille|blueberr)/, 1.5], [/^(cerise|cherr)/, 7], [/^(tomate cerise|cherry tomato)/, 12], [/^(radis|radish)/, 8], [/^(datte|date)\b/, 8], [/^(abricot|apricot|figue|fig)\b/, 45], [/^(huitre|oyster)/, 10], [/^(moule|mussel)/, 5], [/^(champignon|mushroom)/, 20], [/^(biscuit|cookie)/, 10], [/^(nugget|croquette)/, 18], [/^(raisin|grape)\b/, 5], [/^(asperge|asparagus)/, 18], [/^(saucisse|sausage|merguez|chipolata)/, 60]]
/** Grams of what was said, with the food's own portions first. "Un avocat" is a whole one even when its usual portion is half. */
export function gramsOf(p: Pick<Phrase, 'grams' | 'count' | 'measure' | 'size'>, f: Pick<Food, 'portions' | 'liquid'> & { name?: string }): number {
  const r = (g: number) => g < 10 ? Math.round(g * 10) / 10 : Math.round(g)
  if (p.grams != null) return r(p.grams)
  const portion = f.portions[0], named = (re: RegExp) => f.portions.find(x => re.test(plain(x.name))), by = p.measure && NAMED[p.measure] && named(NAMED[p.measure]!)
  const sized = p.size === 'small' ? named(/petit|small/) : p.size === 'large' ? named(/grand|gros|large|big/) : undefined, k = sized ? 1 : p.size === 'small' ? 0.75 : p.size === 'large' ? 1.3 : 1
  if (p.measure && !(p.measure === 'portion' && portion)) return r((p.count ?? 1) * k * (by?.g ?? WEIGHS[p.measure][f.liquid || /^(lait|milk|soupe|soup|potage|bouillon|broth|kefir)\b/.test(plain(f.name ?? '')) ? 1 : 0]))
  const one = p.count != null && !p.measure && f.name ? ONE.filter(([re]) => re.test(plain(f.name!))).at(-1) : undefined; if (one) return r(p.count! * k * one[1])
  const whole = !portion ? 100 : /^(½|1\/2)/.test(portion.name) ? portion.g * 2 : /^(¼|1\/4)/.test(portion.name) ? portion.g * 4 : portion.g
  return p.count == null ? portion?.g ?? 100 : r(p.count * k * (sized?.g ?? (p.measure ? portion!.g : whole)))
}
