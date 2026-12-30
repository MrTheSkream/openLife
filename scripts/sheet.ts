// Contact sheets of the animations, to check them by eye. First and last pose of each, with what it is meant to show.
//   node scripts/sheet.ts out.html [first] [count]            one figure per drawn move
//   node scripts/sheet.ts out.html [first] [count] all        one per move and its words, as the catalogue uses them ("curl+bar+one")
//   node scripts/sheet.ts out.html [first] [count] ex [text]  one per exercise, with its name; text filters ids, names and families
//   node scripts/sheet.ts out.html 0 200 random [seed]        exercises drawn at random, the same ones for the same seed
// It also prints the hands and feet that cannot reach where a pose puts them. A .html opens in any browser.
import { writeFileSync } from 'node:fs'
import { EXERCISES, type CatalogExercise } from '../shared/src/exercises.ts'
import { ALL_MOVES, moveOf } from '../web/src/anim/resolve.ts'
import { draw, poseAt } from '../web/src/anim/rig.ts'
import type { P } from '../web/src/anim/types.ts'
const C = { body: '#8d95a5', far: '#c3c8d2', hot: '#e8482f', warm: '#f3a48f', prop: '#2b3245', propFill: '#2b3245' }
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
  return `<figure style="width:${shown.length * 86}px">${shown.map(i => `<svg viewBox="-12 -34 224 224">${m.top ? '' : '<path d="M-10 181H210" stroke="#ddd" stroke-width="2"/>'}${draw(m, poseAt(m, i), e?.primary ?? [], e?.secondary ?? []).map(s => `<path d="${s.d}" stroke-linecap="round" stroke-linejoin="round" stroke="${s.w ? C[s.c] : 'none'}" stroke-width="${s.w}" fill="${s.fill ? C[s.c] : 'none'}"/>`).join('')}</svg>`).join('')}<figcaption>${text}</figcaption></figure>`
}).join('')
writeFileSync(out, `<meta charset="utf-8"><style>body{margin:4px;font:11px/1.2 sans-serif;display:flex;flex-wrap:wrap;gap:3px;width:1560px}figure{margin:0;border:1px solid #ddd;text-align:center}svg{width:84px}</style>${html}`)
