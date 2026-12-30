// Finds the texts written inline as L('français', 'English') and say(lang, 'français', 'English').
// Used by scripts/i18n.ts (the report) and by the web build, which hands L the pattern behind a `…${x}…` text.
import { parseAst } from 'rolldown/parseAst'

type Node = { type: string, start: number, end: number, [k: string]: any }
/** `ends`: values that are only the English plural ending, which another language may drop. */
export type Text = { fr: string, en: string, vars: Node[], ends?: number[] }
export type Found = { call: Node, last: Node, text: Text | null, more: Text[] }
/** 'Hello {0}' for `Hello ${name}`; null when the text is not written in place. */
function pattern(n: Node | undefined): { p: string, vars: Node[] } | null {
  if (n?.type === 'Literal' && typeof n.value === 'string') return { p: n.value, vars: [] }
  if (n?.type === 'TemplateLiteral') return { p: n.quasis.map((q: Node, i: number) => (i ? `{${i - 1}}` : '') + q.value.cooked).join(''), vars: n.expressions }
  return null
}
export function findTexts(code: string, lang: 'ts' | 'tsx' = 'tsx'): Found[] {
  const out: Found[] = []
  const walk = (n: any) => {
    if (!n || typeof n !== 'object') return
    if (Array.isArray(n)) return n.forEach(walk)
    if (typeof n.type !== 'string') return
    if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && (n.callee.name === 'L' || n.callee.name === 'say')) {
      const [a, b] = n.callee.name === 'L' ? n.arguments : n.arguments.slice(1), fr = pattern(a), en = pattern(b)
      // L(n > 1 ? 'verres' : 'verre', n === 1 ? 'glass' : 'glasses'): every word is one to translate.
      const each = (x: Node | undefined): string[] => x?.type === 'ConditionalExpression' ? [...each(x.consequent), ...each(x.alternate)] : x?.type === 'ParenthesizedExpression' ? each(x.expression) : pattern(x)?.vars.length === 0 ? [pattern(x)!.p] : [], words = fr && en ? [] : each(b)
      if (b) out.push({ call: n, last: b, text: fr && en ? { fr: fr.p, en: en.p, vars: en.vars, ends: en.vars.flatMap((v, i) => v.type === 'ConditionalExpression' && [v.consequent, v.alternate].every(x => x.type === 'Literal' && /^(s|es|y|ies|)$/.test(String(x.value))) ? [i] : []) } : null, more: words.map(w => ({ fr: each(a).join(' / ') || '?', en: w, vars: [] })) })
    }
    for (const k in n) if (k !== 'type' && k !== 'start' && k !== 'end') walk(n[k])
  }
  walk(parseAst(code, { lang } as any))
  return out
}
/** Two texts can share their English and not their French: the longer key tells them apart. */
export const longKey = (fr: string, en: string) => `${en}|${fr}`

/** L(`${n} jours`, `${n} days`) becomes L(…, …, '{0} days', '{0} jours', [n]). */
export function addPatterns(code: string, lang: 'ts' | 'tsx' = 'tsx'): string | null {
  const l = findTexts(code, lang).filter(f => f.text?.vars.length && f.call.callee.name === 'L')
  if (!l.length) return null
  const render = (from: number, to: number, skip?: Found): string => {
    let s = '', at = from
    for (const f of l) {
      if (f === skip || f.last.end < at || f.last.end > to || f.call.start < from || l.some(g => g !== f && g !== skip && g.call.start >= from && g.call.end <= to && g.call.start < f.call.start && g.call.end > f.call.end && g.last.end > f.last.end)) continue
      const { fr, en, vars } = f.text!
      s += code.slice(at, f.last.end) + `, ${JSON.stringify(en)}, ${JSON.stringify(fr)}, [${vars.map(v => render(v.start, v.end, f)).join(', ')}]`; at = f.last.end
    }
    return s + code.slice(at, to)
  }
  return render(0, code.length)
}
export const i18nPatterns = () => ({ name: 'openlife-i18n', enforce: 'pre' as const, transform(code: string, id: string) { if (!/\/web\/src\/.*\.tsx?$/.test(id) || !code.includes('L(`')) return null; const out = addPatterns(code, id.endsWith('x') ? 'tsx' : 'ts'); return out ? { code: out, map: null } : null } })
