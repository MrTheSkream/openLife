// Contact sheets of the animations, to check them by eye. First and last pose of each, with what it is meant to show.
//   node scripts/sheet.ts out.html [first] [count]            one figure per drawn move
//   node scripts/sheet.ts out.html [first] [count] all        one per move and its words, as the catalogue uses them ("curl+bar+one")
//   node scripts/sheet.ts out.html [first] [count] ex [text]  one per exercise, with its name; text filters ids, names and families
//   node scripts/sheet.ts out.html 0 200 random [seed]        exercises drawn at random, the same ones for the same seed
// Settings: SIZE=200 (pixels of a figure), DARK=1, SMALL=1 (as in lists).
// It also prints the hands and feet that cannot reach where a pose puts them. A .html opens in any browser.
import { readFileSync, writeFileSync } from 'node:fs'
import { EXERCISES, type CatalogExercise } from '../shared/src/exercises.ts'
import { ALL_MOVES, moveOf } from '../web/src/anim/resolve.ts'
import { draw, poseAt } from '../web/src/anim/rig.ts'
import type { P } from '../web/src/anim/types.ts'
const { SIZE = '84', DARK = '', SMALL = '' } = process.env, css = readFileSync(new URL('../web/src/styles.css', import.meta.url), 'utf8').split('\n').filter(l => l.startsWith('.fg') || l.includes('--')).join('\n')
const [, , out = 'sheet.html', first = '0', count = '60', mode = 'moves', arg = ''] = process.argv
const used = [...new Set(EXERCISES.map(e => e.anim!))], bases = new Set(used.map(a => a.split('+')[0]!)), missing = used.filter(a => !moveOf(a)), unused = Object.keys(ALL_MOVES).filter(k => !bases.has(k))
if (missing.length) console.log('missing', missing); if (unused.length) console.log('unused', unused)
const random = (seed: number) => { let s = seed; const next = () => (s = (s * 48271) % 2147483647) / 2147483647; return EXERCISES.map(e => [next(), e] as const).sort((a, b) => a[0] - b[0]).map(x => x[1]) }
type Cell = { anim: string, text: string, e?: CatalogExercise }
const ofMove = (id: string): Cell => ({ anim: id, text: id, e: EXERCISES.find(x => x.anim === id) ?? EXERCISES.find(x => x.anim!.split('+')[0] === id) }), ofExercise = (e: CatalogExercise): Cell => ({ anim: e.anim!, text: `${e.name} · ${e.equipment.join(', ')}`, e })
const cells = mode === 'ex' ? EXERCISES.filter(e => !arg || new RegExp(arg, 'i').test(`${e.id} ${e.name} ${e.how}`)).map(ofExercise) : mode === 'random' ? random(+arg || 1).map(ofExercise) : (mode === 'all' ? used.filter(a => a.includes('+')) : [...bases]).map(ofMove)
console.log(cells.length, 'figures')
const far = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1])
const html = cells.slice(+first, +first + +count).map(({ anim, text, e }) => {
  const m = moveOf(anim); if (!m) return ''
  if (!m.top) m.k.forEach((p, i) => { const r = Math.PI / 180, s: P = [p.h[0] + 52 * Math.sin(p.t * r), p.h[1] - 52 * Math.cos(p.t * r)], arm = m.v ? 80 : 62, off = [!p.el && far(s, p.a) > arm + 14 && 'hand', p.b && !p.el2 && far(s, p.b) > arm + 14 && 'far hand', !p.kl && far(p.h, p.f) > 100 && 'foot'].filter(Boolean); if (off.length) console.log(`${anim} pose ${i}: ${off.join(', ')} out of reach`) })
  const n = m.k.length, shown = n > 3 ? [0, Math.floor(n / 2), n - 1] : n === 3 ? [0, 1, 2] : [0, 1]
  return `<figure style="width:${shown.length * (+SIZE + 2)}px">${shown.map(i => `<svg viewBox="-12 -34 224 224">${m.top ? '' : '<path d="M-10 181H210" stroke="var(--line)" stroke-width="2"/>'}<g class="fg${SMALL ? ' small' : ''}">${draw(m, poseAt(m, i), e?.primary ?? [], e?.secondary ?? [], !!SMALL).map(s => `<path d="${s.d}" class="${s.c}"${s.w ? ` stroke-width="${s.w}"` : ''}/>`).join('')}</g></svg>`).join('')}<figcaption>${text}</figcaption></figure>`
}).join('')
writeFileSync(out, `<!doctype html><html${DARK ? ' data-theme="dark"' : ''}><meta charset="utf-8"><style>${css}\n::-webkit-scrollbar{display:none}body{margin:4px;font:11px/1.2 sans-serif;display:flex;flex-wrap:wrap;gap:3px;width:1560px;background:var(--bg);color:var(--ink)}figure{margin:0;border:1px solid var(--line);text-align:center}svg{width:${SIZE}px}</style>${html}`)
