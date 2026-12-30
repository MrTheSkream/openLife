// Curves in the space of a bone. A shape is a list of points [across, along, across, along…]; a frame puts them on the page.
import type { P } from './types.ts'

export type Frame = (x: number, y: number) => P
/** One path. `c` is a class of styles.css; the page only ever changes `d`. */
export type Seg = { d: string, c: string, w?: number }
export const R = Math.PI / 180
export const add = (p: P, x: number, y: number): P => [p[0] + x, p[1] + y]
export const mid = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
export const clamp = (n: number, a = 0, b = 1) => n < a ? a : n > b ? b : n
export const smooth = (n: number, a: number, b: number) => { const t = clamp((n - a) / (b - a)); return t * t * (3 - 2 * t) }
// Writing numbers is most of the work of a frame, so each one is only written once: tenths for the big figure, whole units for thumbnails.
const FINE: string[] = [], ROUGH: string[] = []; let K = 10, T = FINE
export const precision = (small: boolean) => { K = small ? 1 : 10; T = small ? ROUGH : FINE }
const n = (v: number) => { const i = Math.round(v * K); return i < -4000 ? ` ${i / K}` : T[i + 4000] ??= ` ${i / K}` }, xy = (p: P) => n(p[0]) + n(p[1])
export const line = (...p: P[]) => 'M' + p.map(xy).join('L')
export const circle = (c: P, r: number) => `M${n(c[0] - r)}${n(c[1])}a${n(r)}${n(r)} 0 1 1${n(2 * r)} 0a${n(r)}${n(r)} 0 1 1${n(-2 * r)} 0Z`
/** A closed smooth outline that stays inside its points, so no angle of a joint can make a spike. All turn the same way, mirrored or not: shapes of one path add up instead of making holes. */
export function blob(f: Frame, a: readonly number[]): string {
  const p: P[] = []; for (let i = 0; i < a.length; i += 2) p.push(f(a[i]!, a[i + 1]!))
  let area = 0, q = p.at(-1)!; for (const r of p) { area += q[0] * r[1] - r[0] * q[1]; q = r }
  if (area < 0) p.reverse()
  q = p.at(-1)!
  // In a thumbnail these points are a pixel apart: straight lines between points of the same curve look alike, and every other one will do for a long outline.
  if (K === 1) { let d = 'M'; const k = p.length > 13 ? 2 : 1; for (let i = 0; i < p.length; i += k) { q = p[i ? i - 1 : p.length - 1]!; const c = p[i]!, e = p[i + 1] ?? p[0]!; d += n(q[0] / 8 + c[0] * 0.75 + e[0] / 8) + n(q[1] / 8 + c[1] * 0.75 + e[1] / 8) + (i ? '' : 'L') } return d + 'Z' }
  let d = 'M' + n((q[0] + p[0]![0]) / 2) + n((q[1] + p[0]![1]) / 2)
  for (let i = 0; i < p.length; i++) { const c = p[i]!, e = p[i + 1] ?? p[0]!; d += 'Q' + n(c[0]) + n(c[1]) + n((c[0] + e[0]) / 2) + n((c[1] + e[1]) / 2) }
  return d + 'Z'
}
/** An open smooth line through the middles of its points, from the first to the last. */
export function curve(f: Frame, a: readonly number[]): string {
  let d = `M${xy(f(a[0]!, a[1]!))}`; const l = a.length
  for (let i = 2; i < l - 2; i += 2) { const p = f(a[i]!, a[i + 1]!), q = f(a[i + 2]!, a[i + 3]!); d += `Q${xy(p)}${xy(i === l - 4 ? q : [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2])}` }
  return l > 4 ? d : `${d}L${xy(f(a[2]!, a[3]!))}`
}
export const poly = (f: Frame, a: readonly number[]) => { const p: P[] = []; for (let i = 0; i < a.length; i += 2) p.push(f(a[i]!, a[i + 1]!)); return line(...p) + 'Z' }
/** Fibres of a muscle: lines between its two sides, from the first point to the opposite one. */
export function fibres(f: Frame, a: readonly number[]): string {
  const l = a.length / 2, half = l >> 1; if (half < 3) return ''
  let d = ''
  for (const k of [0.33, 0.67]) { const p: number[] = []; for (let i = 1; i < half + (l & 1); i++) { const j = l - i; p.push(a[2 * i]! + (a[2 * j]! - a[2 * i]!) * k, a[2 * i + 1]! + (a[2 * j + 1]! - a[2 * i + 1]!) * k) } if (p.length > 3) d += curve(f, p) }
  return d
}
/** Around a point, turned by an angle: x to the right, y down before turning. */
export const axes2 = (p: P, deg: number): Frame => { const s = Math.sin(deg * R), c = Math.cos(deg * R); return (x, y) => [p[0] + c * x - s * y, p[1] + s * x + c * y] }
