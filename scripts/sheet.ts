// Contact sheet of the animations, to check them by eye: node scripts/sheet.ts out.html [first] [count] [all]
// One figure per drawn move, or with "all" one per variant the catalogue really uses ("curl+bar+one").
import { writeFileSync } from 'node:fs'
import { EXERCISES } from '../shared/src/exercises.ts'
import { ALL_MOVES, moveOf } from '../web/src/anim/resolve.ts'
import { draw, poseAt } from '../web/src/anim/rig.ts'
const C = { body: '#8d95a5', far: '#c3c8d2', hot: '#e8482f', warm: '#f3a48f', prop: '#2b3245', propFill: '#2b3245' }
const [, , out, first = '0', count = '40', mode] = process.argv
const used = [...new Set(EXERCISES.map(e => e.anim!))], bases = new Set(used.map(a => a.split('+')[0]!)), missing = used.filter(a => !moveOf(a)); if (missing.length) console.log('missing', missing)
console.log('unused', Object.keys(ALL_MOVES).filter(k => !bases.has(k)))
const names = mode === 'all' ? used.filter(a => a.includes('+')) : mode ? used.filter(a => a.includes(mode)) : [...bases]
console.log(names.length, 'figures')
const html = names.slice(+first, +first + +count).map(id => {
  const m = moveOf(id); if (!m) return ''
  const e = EXERCISES.find(x => x.anim === id) ?? EXERCISES.find(x => x.anim!.split('+')[0] === id)
  return `<figure>${m.k.slice(0, 5).map((_, i) => `<svg viewBox="-12 -34 224 224">${m.top ? '' : '<path d="M-10 181H210" stroke="#ddd" stroke-width="2"/>'}${draw(m, poseAt(m, i), e?.primary ?? [], e?.secondary ?? []).map(s => `<path d="${s.d}" stroke-linecap="round" stroke-linejoin="round" stroke="${s.w ? C[s.c] : 'none'}" stroke-width="${s.w}" fill="${s.fill ? C[s.c] : 'none'}"/>`).join('')}</svg>`).join('')}<figcaption>${id}</figcaption></figure>`
}).join('')
writeFileSync(out!, `<style>body{margin:4px;font:13px sans-serif;display:flex;flex-wrap:wrap;gap:4px}figure{margin:0;border:1px solid #ddd;text-align:center}svg{width:112px}</style>${html}`)
