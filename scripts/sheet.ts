// Contact sheet of every animation, to check them by eye: node scripts/sheet.ts out.html [first] [count]
import { writeFileSync } from 'node:fs'
import { EXERCISES } from '../shared/src/exercises.ts'
import { MOVES } from '../web/src/anim/moves.ts'
import { draw, poseAt } from '../web/src/anim/rig.ts'
const C = { body: '#8d95a5', far: '#c3c8d2', hot: '#e8482f', warm: '#f3a48f', prop: '#2b3245', propFill: '#2b3245' }
const [, , out, first = '0', count = '40'] = process.argv
const missing = [...new Set(EXERCISES.map(e => e.anim!))].filter(a => !MOVES[a]); if (missing.length) console.log('missing', missing)
const html = Object.entries(MOVES).slice(+first, +first + +count).map(([id, m]) => {
  const e = EXERCISES.find(x => x.anim === id)
  return `<figure>${m.k.slice(0, 3).map((_, i) => `<svg viewBox="-10 -30 220 220">${'<path d="M-10 180H210" stroke="#ddd" stroke-width="2"/>'}${draw(m, poseAt(m, i), e?.primary ?? [], e?.secondary ?? []).map(s => `<path d="${s.d}" stroke-linecap="round" stroke-linejoin="round" stroke="${s.w ? C[s.c] : 'none'}" stroke-width="${s.w}" fill="${s.fill ? C[s.c] : 'none'}"/>`).join('')}</svg>`).join('')}<figcaption>${id}${e ? '' : ' (unused)'}</figcaption></figure>`
}).join('')
writeFileSync(out!, `<style>body{margin:4px;font:11px sans-serif;display:grid;grid-template-columns:repeat(5,1fr);gap:4px}figure{margin:0;border:1px solid #ddd;text-align:center}svg{width:32%}</style>${html}`)
