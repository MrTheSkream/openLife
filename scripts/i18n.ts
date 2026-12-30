// Translations. French and English live in the code as L('…', '…'); the others in shared/i18n/<lang>.json.
//   node scripts/i18n.ts                    what is missing, everywhere (fails when something is)
//   node scripts/i18n.ts missing de         one line per missing text: id, English, French, separated by tabs
//   node scripts/i18n.ts add de file.tsv    files the answers: id, a tab, the translation; checks that values {0} are kept
//                                         "{0} Satz || {0} Sätze" gives the singular, then the plural
//   node scripts/i18n.ts prune              drops the translations nobody asks for any more
import { createHash } from 'node:crypto'
import { globSync, readFileSync, writeFileSync } from 'node:fs'
import { ACTIVITIES } from '../shared/src/activities.ts'
import { DRINKS } from '../shared/src/drinks.ts'
import { findTexts, longKey } from '../web/i18n-ast.ts'

const LANGS = ['de', 'es', 'it', 'pt'], root = `${import.meta.dirname}/..`, file = (l: string) => `${root}/shared/i18n/${l}.json`
const texts = new Map<string, { en: string, fr: Map<string, string> }>(), notes: string[] = []
const ends = new Map<string, number[]>(), want = (fr: string, en: string, where: string) => { if (!/\p{L}/u.test(en.replace(/\{\d+\}/g, ''))) return; const t = texts.get(en) ?? { en, fr: new Map() }; if (!t.fr.has(fr)) t.fr.set(fr, where); texts.set(en, t) }
for (const f of [...globSync('web/src/**/*.{ts,tsx}', { cwd: root }), ...globSync('server/src/**/*.ts', { cwd: root }), 'shared/src/daytext.ts'].filter(f => !f.startsWith('web/src/anim/')).sort()) {
  const code = readFileSync(`${root}/${f}`, 'utf8'), line = (n: number) => `${f}:${code.slice(0, n).split('\n').length}`
  for (const x of findTexts(code, f.endsWith('x') ? 'tsx' : 'ts')) {
    if (x.text) { want(x.text.fr, x.text.en, line(x.call.start)); if (x.text.ends?.length) ends.set(x.text.en, x.text.ends) }
    else if (x.more.length) for (const m of x.more) want(m.fr, m.en, line(x.call.start))
    else if (!f.endsWith('lib/i18n.ts')) notes.push(`text from data, its words must be listed in this script: ${line(x.call.start)}  ${code.slice(x.call.start, x.call.end).slice(0, 70)}`)
  }
}
// Words that live in data rather than in a page. Add new tables here.
for (const [k, a] of Object.entries(ACTIVITIES)) want(a.fr, a.en, `activity ${k}`)
for (const d of DRINKS) want(d.fr, d.en, `drink ${d.id}`)
for (const m of readFileSync(`${root}/server/src/push.ts`, 'utf8').matchAll(/fr: '([^']+)', en: '([^']+)'/g)) want(m[1]!, m[2]!, 'server/src/push.ts')
// Left in English for the added languages, as the language setting says: names and instructions of exercises, reasons of a target.

/** English words that stand for different things. */
const SPLIT = new Set<string>(['Set', 'Sets', 'sets', 'Goal', 'More', 'Rest', 'left', 'Plan', 'Back', 'Front', 'back', 'Weight', 'Done', 'done', 'Load', 'Day', 'Log', 'Follow', 'Hold', 'to', 'Time', 'last', 'Light', 'light', 'Left', 'right', 'Right', 'over', 'on', 'Training', 'Record', 'Track', 'trend', 'Remove', 'Current', 'Note', 'From', 'added', 'Kind', 'Off', 'Hips', 'High', 'Low', 'Resume', 'Share', 'Join', 'Bench', 'None'])
/** Every value has to be there, in both halves of "one || several". The English plural ending may go. */
const fits = (t: string, en: string) => { const off = (s: string) => (ends.get(en) ?? []).reduce((a, i) => a.replaceAll(`{${i}}`, ''), s); return t.split(' || ').every(h => holes(off(h)) === holes(off(en))) }
const holes = (s: string) => (s.match(/\{\d+\}/g) ?? []).sort().join(), read = (l: string) => JSON.parse(readFileSync(file(l), 'utf8')) as Record<string, string>
const save = (l: string, d: Record<string, string>) => writeFileSync(file(l), JSON.stringify(Object.fromEntries(Object.entries(d).sort(([a], [b]) => a < b ? -1 : 1)), null, 0).replace(/","/g, '",\n"').replace(/^\{/, '{\n').replace(/\}$/, '\n}\n'))
const missing = (l: string) => { const d = read(l); return [...texts.values()].filter(t => !d[t.en] && ![...t.fr.keys()].every(fr => d[longKey(fr, t.en)])) }
const wanted = (k: string) => texts.has(k) || [...texts.values()].some(t => [...t.fr.keys()].some(fr => longKey(fr, t.en) === k))
const id = (k: string) => createHash('sha1').update(k).digest('hex').slice(0, 7)
/** A text said two ways in French can need two translations: each way then has its own line. */
const asked = (t: { en: string, fr: Map<string, string> }) => t.fr.size > 1 && SPLIT.has(t.en) ? [...t.fr.keys()].map(fr => ({ k: longKey(fr, t.en), en: t.en, fr })) : [{ k: t.en, en: t.en, fr: [...t.fr.keys()].join(' / ') }]
const [, , cmd, lang, arg] = process.argv, flat = (s: string) => s.replace(/\n/g, '\\n').replace(/\t/g, ' ')
if (cmd === 'missing') { const d = read(lang!); for (const t of missing(lang!)) for (const x of asked(t)) if (!d[x.k]) console.log([id(x.k), flat(x.en), flat(x.fr)].join('\t')) }
else if (cmd === 'add') {
  const d = read(lang!), bad: string[] = [], by = new Map([...texts.values()].flatMap(asked).map(x => [id(x.k), x])); let n = 0
  for (const l of readFileSync(arg!, 'utf8').split('\n').filter(l => l.trim())) { const [i, ...v] = l.split('\t'), x = by.get(i!.trim()), words = v.join(' ').trim().replace(/\\n/g, '\n'), t = words && x ? x.en.match(/^\s*/)![0] + words + x.en.match(/\s*$/)![0] : words; if (!x) bad.push(`unknown id: ${l}`); else if (!t || !fits(t, x.en)) bad.push(`values differ: ${i} ${x.en} -> ${t}`); else { d[x.k] = t; n++ } }
  save(lang!, d); console.log(`${lang}: ${n} added, ${missing(lang!).length} missing`); if (bad.length) { console.log(bad.join('\n')); process.exitCode = 1 }
}
else if (cmd === 'prune') for (const l of LANGS) { const d = read(l), keep = Object.fromEntries(Object.entries(d).filter(([k]) => wanted(k))); save(l, keep); console.log(`${l}: ${Object.keys(d).length - Object.keys(keep).length} dropped`) }
else {
  console.log(`${texts.size} texts`)
  for (const l of LANGS) { const m = missing(l), old = Object.keys(read(l)).filter(k => !wanted(k)).length; console.log(`${l}: ${m.length ? `${m.length} missing` : 'complete'}${old ? `, ${old} no longer used` : ''}`); if (m.length) process.exitCode = 1; for (const t of m.slice(0, cmd === 'all' ? 1e9 : 5)) console.log(`   ${t.en}   (${[...t.fr.values()][0]})`) }
  if (notes.length) console.log(`\nTo look at:\n${notes.join('\n')}`)
}
