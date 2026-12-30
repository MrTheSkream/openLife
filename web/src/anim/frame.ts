import { draw, poseAt } from './rig.ts'
import type { Move } from './types.ts'

type Box = [number, number, number, number]
const none = (): Box => [9e9, 9e9, -9e9, -9e9], see = (b: Box, x: number, y: number) => { if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y }
/** How far a drawing goes, read from its own path: the letters shape.ts and gear.ts write, no others. */
function extent(d: string, b: Box, grow: number) {
  let x = 0, y = 0
  for (const [, k, rest] of d.matchAll(/([MLQahvZz])([^MLQahvZz]*)/g)) {
    const v = rest!.match(/-?\d*\.?\d+/g)?.map(Number) ?? [], to = () => { see(b, x - grow, y - grow); see(b, x + grow, y + grow) }
    if (k === 'a') { const r = v[0]!; see(b, x + Math.min(0, v[5]!), y - r); see(b, x + Math.max(0, v[5]!), y + r); x += v[5]!; y += v[6]! }
    else if (k === 'h') { x += v[0]!; to() } else if (k === 'v') { y += v[0]!; to() }
    else for (let i = 0; i + 1 < v.length; i += 2) { x = v[i]!; y = v[i + 1]!; to() }
  }
}
const boxes = new WeakMap<Move, string>()
/** The whole move with its gear and no more, so that the body is as large as the page allows and never jumps. Long rails, walls and cables may leave the picture. */
export function around(m: Move): string {
  let out = boxes.get(m); if (out) return out
  const body = none(), gear = none(), far = 42
  for (let i = 0; i < m.k.length; i++) for (const s of draw(m, poseAt(m, i), [], [])) extent(s.d, /^(g|see)/.test(s.c) ? gear : body, 1.5)
  let l = Math.min(body[0], Math.max(gear[0], body[0] - far)), r = Math.max(body[2], Math.min(gear[2], body[2] + far)), u = Math.min(body[1], Math.max(gear[1], body[1] - far)), d = Math.max(body[3], Math.min(gear[3], body[3] + far))
  l -= 5; r += 5; u -= 5; d = m.top ? d + 5 : Math.max(187, d + 3)
  // Neither a slit nor a tower: a lying body keeps some air above, a standing one some on its sides.
  const w = Math.max(r - l, (d - u) * 0.86, 120), h = Math.max(d - u, w * 0.62), c = (l + r) / 2
  out = [c - w / 2, m.top ? (u + d - h) / 2 : d - h, w, h].map(Math.round).join(' '); boxes.set(m, out); return out
}
