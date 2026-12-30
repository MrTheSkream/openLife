// Lists places in the pages where a unit is written by hand instead of going through web/src/lib/units.ts.
//   node scripts/units.ts [part of a file name]
//   node scripts/units.ts fix [part of a file name]    rewrites the plain `${fmt(x, 1)} kg` into `${U.kg.s(x, 1)}` first
import { globSync, readFileSync, writeFileSync } from 'node:fs'
const root = `${import.meta.dirname}/..`, fix = process.argv[2] === 'fix', only = process.argv[fix ? 3 : 2] ?? ''
/** `{fmt(x, d)} kg` to `{U.kg.s(x, d)}`, brackets counted so that x can hold calls of its own. */
function rewrite(code: string): string {
  let out = '', at = 0
  for (const m of code.matchAll(/\{(fmt|signed)\(/g)) {
    if (m.index < at) continue
    let i = m.index + m[0].length, depth = 1, comma = -1
    for (; i < code.length && depth; i++) { const c = code[i]!; if ('([{'.includes(c)) depth++; else if (')]}'.includes(c)) depth--; else if (c === ',' && depth === 1) comma = i }
    const unit = code.slice(i).match(/^\} (kg|cm|km|ml|kcal)(?![\w])/)?.[1]; if (!unit) continue
    let x = code.slice(m.index + m[0].length, comma > 0 ? comma : i - 1); const d = comma > 0 ? code.slice(comma + 1, i - 1).trim() : '0'
    if (unit === 'km') { if (!x.endsWith(' / 1000')) continue; x = x.slice(0, -7) }
    out += code.slice(at, m.index) + `{U.${unit}.${m[1] === 'fmt' ? 's' : 'd'}(${x}${unit === 'kcal' || unit === 'ml' ? '' : `, ${d}`})}`; at = i + 1 + unit.length + 1
  }
  return out + code.slice(at)
}
const UNIT = '(kg|lb|cm|km|ml|kcal|kJ)', WORD = new RegExp(`(\\} |="| \\(|> ?|'|\\d )${UNIT}(?=['")<\`.,/ ])`, 'g')
/** Said on purpose: choosing the unit itself, table headings of an export, variables that happen to be called kg. */
const FINE = /=== '$|q=\{[^}]*'$|\['$|\| '$|, '$|q="$|\bq: '$|, $|'pct' : '$|imperial\('$|Taille \($|Height \($/
let n = 0
for (const f of globSync('web/src/{pages,ui}/**/*.tsx', { cwd: root }).sort()) if (f.includes(only)) {
  if (fix) { const was = readFileSync(`${root}/${f}`, 'utf8'); let now = rewrite(was); if (now !== was) { if (!/import \{[^}]*\bU\b[^}]*\} from '[./]+lib\/units/.test(now)) now = now.replace(/^(import .* from '([./]+)lib\/i18n\.ts')$/m, "$1\nimport { U } from '$2lib/units.ts'"); writeFileSync(`${root}/${f}`, now) } }
  readFileSync(`${root}/${f}`, 'utf8').split('\n').forEach((l, i) => { for (const m of l.matchAll(WORD)) { const before = l.slice(0, m.index + m[1]!.length); if (FINE.test(before) || /100 $|248 $|e1rm' \? '$|\?\? '$|Record<'$|field\('$/.test(before) || /^' \||^'(> \| undefined)?[ >}]*(\||>)|^'>/.test(l.slice(m.index + m[0].length)) || /^\s*(import|\/\/|\*|\/\*)/.test(l)) continue; const near = l.slice(Math.max(0, m.index - 45), m.index + 25); n++; console.log(`${f}:${i + 1}:${m.index + 1}  ${near.trim()}`) } })
}
console.log(n ? `${n} to look at` : 'every unit goes through units.ts'); process.exitCode = n ? 1 : 0
