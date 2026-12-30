// The muscle map: the character standing straight, seen from the front and from behind, with every muscle as a path of
// its own. Drawn by hand for this pose, one half and its mirror: x goes out from the middle of the body, y down.
import type { Muscle } from '@openlife/shared/schema.ts'
import type { Seg } from './shape.ts'
import type { P } from './types.ts'

type Half = readonly number[]
const HEAD: Half = [0, 4, 4.6, 4.8, 7.8, 9, 8, 15, 6.9, 20.6, 4.2, 25.4, 0, 27.2], EAR: Half = [7.6, 13.4, 9.2, 13, 9.2, 16.4, 7.4, 18.6]
const HAIR: Half = [0, 2.6, 5, 3.4, 8.6, 8, 8.7, 13.6, 7.6, 13.4, 7.1, 10.2, 4.2, 8.8, 0, 8.8], CAP: Half = [0, 2.6, 5, 3.4, 8.6, 8, 8.7, 14, 7.6, 19.6, 4.8, 22.8, 0, 23.4]
const TRUNK: Half = [0, 22, 5, 22, 5.1, 28.6, 6.6, 32.8, 12, 35.6, 18.6, 37.8, 20.4, 43, 19.2, 50, 17.8, 56.4, 17, 62, 15, 70, 13.3, 77, 12.9, 82, 14, 88, 15.2, 94, 14.8, 98, 12, 100, 0, 100]
const LEG: Half = [14.4, 89, 16.6, 97, 17.5, 105, 17.2, 115, 15.8, 125, 14, 133.6, 13.4, 139, 14, 146, 13.6, 154, 12, 162.6, 10.9, 169, 10.8, 176, 6.6, 176, 6.6, 169, 5.6, 162, 4.5, 154.6, 4.4, 147, 5.4, 139.6, 5.2, 133.6, 3.8, 125, 2, 114.6, 0.9, 106, 0.4, 98.6, 4, 90]
const ARM: Half = [14.6, 39.6, 17.6, 37, 21.6, 37.4, 25, 40.4, 26.5, 45.4, 26.5, 52, 26.4, 58.6, 26.9, 65, 28.3, 70, 29.9, 75.6, 30.3, 82, 29.8, 89, 29.7, 95.4, 26.1, 96, 25.4, 90, 24.2, 83, 22.6, 76.6, 21.4, 70.6, 20.2, 64, 18.8, 58, 17.2, 51]
const HAND: Half = [26, 94.4, 29.8, 94, 31.2, 97.6, 31.7, 103, 31, 108.4, 29.4, 111, 27.9, 109.8, 27, 105.4, 26.6, 102.4, 25.8, 105.6, 24.4, 106, 24.2, 102.4, 25.2, 98]
const SHORTS: Half = [0, 87.6, 13.8, 87.6, 16, 94, 17.7, 102, 18, 112.6, 10, 114, 2.4, 112.4, 1, 105, 0, 101.4]
const SHOE: Half = [6.4, 171.6, 11, 171.6, 11.8, 175.6, 14, 179.4, 14.2, 182.6, 10, 183.6, 6.2, 183.2, 5.4, 179.4, 6, 175], HEEL: Half = [6.4, 171.6, 11, 171.6, 11.6, 176.6, 13, 180.4, 12.8, 183.2, 9, 183.8, 5.8, 183.2, 5.6, 178]
const KNEE: Half = [7.4, 136.4, 9.5, 134.8, 11.6, 136.4, 11.8, 139.4, 9.6, 142, 7.4, 139.6]

const SIDE: [Muscle, Half] = ['sideDelts', [21, 38.4, 23.9, 40.2, 25.9, 45, 25.8, 50, 24.4, 55, 22.7, 51.4, 22.4, 45]]
const FRONT: [Muscle | '', Half][] = [
  ['neck', [4.5, 24, 4.6, 29, 2.4, 35.6, 0.8, 38, 1, 34.6, 2.8, 29]], ['traps', [5.1, 31.6, 6.8, 34, 14.4, 36.9, 9.4, 37.8, 4.4, 37, 3.8, 35]],
  ['chest', [0.7, 41.4, 4.4, 39.4, 11, 39.4, 15.4, 42, 18, 49.4, 15.2, 54.6, 9.4, 56.4, 3.4, 55.2, 0.7, 52]],
  ['frontDelts', [14.8, 39.8, 17.8, 38, 20.6, 39.4, 21.6, 45, 21.4, 49.4, 20.2, 53, 18.6, 50, 16.9, 44.6]], SIDE,
  ['biceps', [19.3, 57, 20.3, 54.6, 22, 54.6, 23.7, 58.2, 24.7, 63.6, 24.4, 69, 23.4, 72, 22, 69.4, 20.6, 63.6]], ['triceps', [25, 57, 25.9, 58, 26.1, 62, 26.2, 66, 25.7, 67.2, 25.3, 62.4]],
  ['forearms', [25.9, 69, 27.6, 70.6, 29.3, 76, 29.6, 82.4, 28.7, 90.6, 27.7, 83, 26.2, 75.6]], ['forearms', [22.4, 72.4, 24.6, 74.4, 26.6, 81.6, 27.6, 91.4, 26.2, 90.4, 24.8, 83, 23.2, 77]],
  ['abs', [0.6, 58.8, 1.2, 57.6, 3.4, 57.2, 5.6, 58, 6.2, 59.8, 6.2, 62, 5.4, 63.2, 1.2, 63.2, 0.6, 62.4]], ['abs', [0.6, 65.4, 1.2, 64.6, 5.6, 64.6, 6.3, 65.8, 6.3, 69.2, 5.6, 70.3, 1.2, 70.3, 0.6, 69.5]], ['abs', [0.6, 72.5, 1.2, 71.7, 5.6, 71.7, 6.3, 72.9, 6.2, 76.4, 5.5, 77.5, 1.2, 77.5, 0.6, 76.7]], ['abs', [0.6, 79.8, 1.2, 78.9, 5.4, 78.9, 6, 80.2, 5.5, 86, 3.5, 92.4, 1.3, 95.6, 0.7, 94.6, 0.6, 92.6, 0.6, 81.6]],
  ['obliques', [7.4, 66, 10.6, 66.6, 14.2, 68.4, 12.5, 76, 12.1, 82, 13, 87.6, 10, 89.4, 7, 86, 7.2, 76]], ['lats', [16.3, 57, 16.6, 61, 15, 67, 14.5, 62]],
  ['', [7.6, 58.6, 11.6, 57.8, 13.8, 59.4, 11.4, 60.8]], ['', [7.6, 61.4, 11.4, 61.4, 13.8, 63, 11.2, 64]],
  ['hipFlexors', [12.7, 90, 13.3, 92.8, 10.2, 98.4, 6.4, 102.4, 4, 101.6, 6.8, 96]], ['abductors', [14.7, 92, 16.3, 98, 16.8, 105.6, 15.4, 108.4, 14.3, 101, 14, 96]],
  ['adductors', [2, 105.4, 4.6, 104.4, 7.2, 105, 7.5, 110, 5.8, 117.6, 4.2, 122.6, 3, 114.6]],
  ['quads', [10.4, 101, 12.8, 100.4, 13.8, 108, 13.2, 118, 11.4, 128.6, 9.6, 133, 8.4, 126, 8.2, 114, 8.8, 105.4]], ['quads', [15.2, 111, 16.7, 109.6, 16.2, 119, 14.4, 129, 12.6, 134.6, 12.4, 129, 14, 120]], ['quads', [7.3, 114.6, 7.6, 125, 8.8, 133.6, 7.4, 136.4, 5.8, 133.4, 4.8, 126, 5.8, 120]],
  ['calves', [5.4, 143.6, 7.2, 147.6, 7, 156, 6.4, 162, 5.3, 155, 5, 148.4]], ['calves', [12.4, 142.6, 13.3, 147, 12.9, 154.4, 11.6, 161, 11, 153, 11.5, 146.6]], ['', [8.8, 143.6, 10.4, 147, 10.2, 156, 9.4, 167, 8.2, 167, 8, 155]],
]
const BACK: [Muscle | '', Half][] = [
  ['neck', [4.3, 25.6, 4.6, 29, 5.8, 32, 3.8, 30.4, 3.1, 26.6]], ['traps', [0.5, 28, 2.6, 28.4, 3.8, 32, 7.4, 34.2, 16, 37.6, 13.4, 40.8, 7.4, 43.6, 3.8, 51, 0.5, 62]],
  ['rearDelts', [15.2, 41.2, 17.7, 38.4, 20.6, 39.4, 21.6, 45, 21.2, 49.4, 19.9, 52.6, 18.1, 49.4, 16.8, 45]], SIDE,
  ['upperBack', [5.6, 49.6, 8.6, 44.6, 13.4, 42.6, 16, 47, 18, 52.6, 16, 55.6, 9, 56.2, 3.6, 57]], ['lats', [2.8, 59.6, 9, 57.6, 16.8, 57.2, 16.3, 63, 14.2, 71, 11.4, 78.6, 8, 77.4, 4.4, 71, 1.8, 65.4]],
  ['lowerBack', [0.5, 67, 2.4, 70, 6.6, 77.6, 9.2, 80.8, 7.4, 85.6, 3.6, 89, 1.2, 90.6, 0.6, 89.4, 0.5, 87.4, 0.5, 69]], ['obliques', [12.7, 78, 12.2, 82.4, 13.2, 87.4, 9, 87, 10.6, 81.6]],
  ['triceps', [19.6, 57.4, 21.2, 54, 22.9, 58, 23.2, 65, 22.2, 69.4, 21.2, 66, 20.2, 61.4]], ['triceps', [23.9, 60, 24.8, 57, 25.9, 56.8, 26.1, 61, 26, 66, 24.6, 69.6, 24, 65]],
  ['forearms', [24.8, 71, 27.4, 69.6, 29.4, 76.4, 29.7, 82.6, 28.8, 90.6, 27.6, 83, 26.4, 76.4]], ['forearms', [22.2, 71.6, 24.2, 73.6, 26, 80.6, 27.5, 91.4, 26, 90, 24.7, 83, 23, 77]],
  ['abductors', [8.4, 88.4, 13.4, 88.4, 15.6, 94, 16.7, 101, 13.2, 95, 9.2, 91.6]], ['glutes', [0.8, 95.6, 4, 92, 8.6, 92.6, 12.6, 96, 15.9, 103, 14.4, 108, 8.4, 110.4, 2.8, 109, 1.3, 105]],
  ['hamstrings', [4.7, 112.6, 8.6, 112.6, 9.2, 121, 8.5, 131, 7, 139.4, 6.2, 133, 5.4, 124]], ['hamstrings', [9.9, 112.8, 13.8, 110.8, 15.1, 116.6, 14.2, 126, 12.8, 138, 11.4, 133, 10.2, 124]], ['adductors', [2.3, 111.8, 3.5, 112.4, 4.2, 117, 4.8, 123.6, 5.1, 128.4, 4.3, 125, 3.1, 118.4]], ['quads', [16.5, 109, 16.6, 116.6, 15.2, 126, 14, 132, 14.7, 125, 15.8, 117]],
  ['calves', [5.6, 142, 8, 140.4, 9.2, 147, 9, 155, 7.4, 159, 5.6, 155.4, 4.9, 148.6]], ['calves', [10.2, 140.6, 12.6, 141.6, 13.4, 147.4, 12.8, 154, 11.2, 157.4, 10, 153.6]], ['calves', [7, 162, 9.3, 159.4, 11.3, 160.8, 10.8, 165.6, 9.6, 170, 8, 170, 7.2, 166.6]],
]
const ARMS: Muscle[] = ['frontDelts', 'sideDelts', 'rearDelts', 'biceps', 'triceps', 'forearms']
const n = (v: number) => ` ${Math.round(v * 100) / 100}`
/** A smooth closed line through every point. */
function shape(p: P[], tight = 0.17): string {
  let d = `M${n(p[0]![0])}${n(p[0]![1])}`; const l = p.length, at = (i: number) => p[(i + l) % l]!
  for (let i = 0; i < l; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2); d += `C${n(b[0] + (c[0] - a[0]) * tight)}${n(b[1] + (c[1] - a[1]) * tight)}${n(c[0] - (e[0] - b[0]) * tight)}${n(c[1] - (e[1] - b[1]) * tight)}${n(c[0])}${n(c[1])}` }
  return d + 'Z'
}
const points = (a: Half, x: number, s: number) => Array.from({ length: a.length / 2 }, (_, i): P => [x + s * a[2 * i]!, a[2 * i + 1]!])
/** Both sides: as one outline when it touches the middle, or as two. */
const pair = (a: Half, x: number, tight?: number) => shape(points(a, x, 1), tight) + shape(points(a, x, -1), tight)
const whole = (a: Half, x: number, tight?: number) => { const r = points(a, x, 1), l = points(a, x, -1).reverse(); return shape([...r, ...l.filter(q => Math.abs(q[0] - x) > 0.01)], tight) }

export type Zone = { m: Muscle, d: string, back: boolean, /** drawn after the arms */ arm: boolean, /** its corners */ at: P[] }
let made: { /** trunk and legs */ base: Seg[], /** drawn over their muscles */ lines: Seg[], arms: Seg[], zones: Zone[] } | undefined
/** In a box of 200 × 187: the front around x = 50, the back around x = 150. */
export function bodyMap() {
  if (made) return made
  const base: Seg[] = [], lines: Seg[] = [], arms: Seg[] = [], zones: Zone[] = []
  for (const back of [false, true]) {
    const x = back ? 150 : 50, list = back ? BACK : FRONT, quiet = (arm: boolean) => list.filter(([m]) => arm === ARMS.includes(m as Muscle)).map(([, a]) => pair(a, x)).join('')
    base.push({ d: pair(LEG, x), c: 'b' }, { d: whole(TRUNK, x), c: 'b' }, { d: quiet(false) + (back ? '' : pair(KNEE, x)), c: 'q' }, { d: whole(SHORTS, x, 0.1) + pair(back ? HEEL : SHOE, x), c: 't' }, { d: pair(EAR, x) + whole(HEAD, x), c: 'b' }, { d: whole(back ? CAP : HAIR, x), c: 'k' })
    lines.push({ d: `M${x} ${back ? 63 : 57.4}V${back ? 92 : 96}`, c: 'l' })
    arms.push({ d: pair(HAND, x), c: 'b' }, { d: pair(ARM, x), c: 'b' }, { d: quiet(true), c: 'q' }, { d: [1, -1].map(s => [28.6, 30.2].map((f, i) => `M${n(x + s * f)}${n(102.6)}L${n(x + s * (f + 0.1))}${n(108.6 - i)}`).join('')).join(''), c: 'l' })
    for (const m of new Set(list.map(([k]) => k))) if (m) { const own = list.filter(([k]) => k === m).map(([, a]) => a); zones.push({ m, d: own.map(a => pair(a, x)).join(''), back, arm: ARMS.includes(m), at: own.flatMap(a => [...points(a, x, 1), ...points(a, x, -1)]) }) }
  }
  return made = { base, lines, arms, zones }
}
/** The muscle under a finger, or the nearest one when it lands just beside. */
export function muscleAt(x: number, y: number, reach = 9): Muscle | null {
  let best: Muscle | null = null, d = reach; for (const z of bodyMap().zones) for (const q of z.at) { const e = Math.hypot(q[0] - x, q[1] - y); if (e < d) { d = e; best = z.m } }
  return best
}
