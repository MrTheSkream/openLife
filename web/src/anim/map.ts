// The muscle map: the same character standing, seen from the front and from behind, with every muscle as a path of its own.
import { MUSCLES, type Muscle } from '@openlife/shared/schema.ts'
import { drawFront } from './rig.ts'
import { precision, type Seg } from './shape.ts'
import type { Move, P, Pose } from './types.ts'

const MOVE: Move = { v: 'front', k: [] }, body = (x: number): Pose => ({ h: [x, 94], t: 0, a: [x + 29.5, 99], el: [x + 24.5, 72], b: [x - 29.5, 99], el2: [x - 24.5, 72], f: [x + 13, 179], g: [x - 13, 179] })
export type Zone = { m: Muscle, d: string, back: boolean, /** drawn after the arms */ arm: boolean, /** its corners */ at: P[] }
const ARMS: Muscle[] = ['frontDelts', 'sideDelts', 'rearDelts', 'biceps', 'triceps', 'forearms']
let made: { /** trunk and legs */ base: Seg[], /** drawn over their muscles */ lines: Seg[], arms: Seg[], zones: Zone[] } | undefined
/** In a box of 200 × 187: the front around x = 50, the back around x = 150. */
export function bodyMap() {
  if (made) return made
  precision(false)
  const base: Seg[] = [], lines: Seg[] = [], arms: Seg[] = [], zones: Zone[] = []
  for (const back of [false, true]) {
    const p = body(back ? 150 : 50); MOVE.k = [p]
    let rest = base; for (const s of drawFront(MOVE, p, () => '', false, back)) { (s.c === 'l' ? lines : rest).push(s); if (s.c === 'k') rest = arms }
    for (const m of MUSCLES) { const d = drawFront(MOVE, p, x => x === m ? 'm' : '', true, back).filter(s => s.c[0] === 'h').map(s => s.d).join(''); if (d) { const n = d.match(/-?[\d.]+/g)!.map(Number); zones.push({ m, d, back, arm: ARMS.includes(m), at: n.flatMap((v, i): P[] => i % 2 ? [] : [[v, n[i + 1]!]]) }) } }
  }
  return made = { base, lines, arms, zones }
}
/** The muscle under a finger, or the nearest one when it lands just beside. */
export function muscleAt(x: number, y: number, reach = 9): Muscle | null {
  let best: Muscle | null = null, d = reach; for (const z of bodyMap().zones) for (const q of z.at) { const e = Math.hypot(q[0] - x, q[1] - y); if (e < d) { d = e; best = z.m } }
  return best
}
