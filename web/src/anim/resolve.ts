// "curl+bar+one" is the curl with a bar in the near hand only: one drawn move serves its variants.
import { MOVES } from './moves.ts'
import { CORE } from './moves-core.ts'
import { LEGS } from './moves-legs.ts'
import { MOBILITY } from './moves-mobility.ts'
import { POWER } from './moves-power.ts'
import { PULL } from './moves-pull.ts'
import { PUSH } from './moves-push.ts'
import type { Move, P, Pose, Prop } from './types.ts'

export const ALL_MOVES: Record<string, Move> = { ...MOVES, ...PUSH, ...PULL, ...LEGS, ...CORE, ...POWER, ...MOBILITY }
const rad = Math.PI / 180, T = 52
export const shoulder = (p: Pose): P => [p.h[0] + T * Math.sin(p.t * rad), p.h[1] - T * Math.cos(p.t * rad)]
const inHand = (p: Prop) => ['bar', 'db', 'kb', 'plate', 'ball'].includes(p.k) && (!('at' in p) || !p.at || p.at === 'hands')
const line = (p: Prop) => (p.k === 'cable' || p.k === 'band') && (!p.to || p.to === 'hands')
const HAND: Record<string, Prop[]> = { bar: [{ k: 'bar' }], ez: [{ k: 'bar', r: 6 }], smith: [{ k: 'bar', r: 8 }], db: [{ k: 'db' }], db1: [{ k: 'db', at: 'mid' }], kb: [{ k: 'kb', both: true }], plate: [{ k: 'plate', r: 11 }], ball: [{ k: 'plate', r: 11 }], sand: [{ k: 'plate', r: 13 }], none: [] }
/** Where each kind of cable or band is fixed. */
const FROM: Record<string, Prop> = {
  low: { k: 'cable', x: 190, y: 172 }, lowFar: { k: 'cable', x: 14, y: 172, one: true }, mid: { k: 'cable', x: 194, y: 92 }, high: { k: 'cable', x: 150, y: -22 }, lowRear: { k: 'cable', x: 6, y: 172 }, rear: { k: 'cable', x: 6, y: 70 },
  bandRear: { k: 'band', x: 6, y: 70 }, faceBand: { k: 'band', x: 194, y: 40 }, highBand: { k: 'band', x: 122, y: -22 }, sideBand: { k: 'band', x: 188, y: 44, both: true }, lowBand: { k: 'band', x: 64, y: 176 },
}
const ON: Record<string, Prop> = {
  footBand: { k: 'band', x: 98, y: -2, to: 'foot' }, footBandLow: { k: 'band', x: 6, y: 172, to: 'foot' }, footBandSide: { k: 'band', x: 14, y: 172, to: 'foot' }, footCable: { k: 'cable', x: 8, y: 172, to: 'foot' }, footDb: { k: 'db', at: 'foot' }, footKb: { k: 'kb', at: 'foot' },
  neckBand: { k: 'band', x: 96, y: 176, to: 'shoulder' }, kneeBand: { k: 'ring' }, hipDb: { k: 'db', at: 'hips' }, hipBand: { k: 'band', x: 100, y: 178, to: 'hips' }, kneeBar: { k: 'bar', at: 'knee', r: 11 },
}
function apply(m: Move, w: string): Move {
  const p = m.p ?? [], front = m.v === 'front', pose = (f: (x: Pose, i: number) => Pose, extra: Partial<Move> = {}): Move => ({ ...m, ...extra, k: m.k.map(f) })
  // Something held in one hand only stays in that hand.
  const solo = p.some(x => 'one' in x && x.one), mark = (l: Prop[]) => solo ? l.map(x => inHand(x) || line(x) ? { ...x, one: true } as Prop : x) : l
  if (m.onHips && ['bar', 'db1', 'band'].includes(w)) return { ...m, p: [...p, w === 'bar' ? { k: 'bar', at: 'hips', r: 15 } : ON[w === 'band' ? 'hipBand' : 'hipDb']!] }
  if (HAND[w]) {
    const rest = p.filter(x => !inHand(x) && !line(x) && !(w === 'none' && x.k === 'cable'))
    if (w === 'none' || !m.onBack || !['bar', 'smith'].includes(w)) {
      // A bar already across the back or the hips stays there when only the machine changes.
      if (w === 'smith' && p.some(x => x.k === 'bar' && x.at)) return { ...m, p: [...p, { k: 'line', pts: [[14, -20], [14, 178]] }] }
      return { ...m, p: [...rest.filter(x => (w !== 'none' || !((x.k === 'bar' || x.k === 'plate') && x.at)) && !(w === 'sand' && x.k === 'bar')), ...mark(w === 'kb' && front && m.k.every(x => x.b ? Math.abs(x.a[0] - x.b[0]) < 24 : x.a[0] < 112) ? [{ k: 'kb', at: 'mid' }] : HAND[w]!), ...(w === 'smith' && !front ? [{ k: 'line', pts: [[14, -20], [14, 178]] } as Prop] : [])] }
    }
    return pose(x => { const s = shoulder(x); return { ...x, a: front ? [s[0] + 34, s[1] + 2] : [s[0] + 7, s[1] + 4], ...(front ? { b: [s[0] - 34, s[1] + 2] as P } : {}), e: 1 } }, { p: [...rest, front ? { k: 'bar' } : { k: 'bar', at: 'back', r: 14 }, ...(w === 'smith' ? [{ k: 'line', pts: [[14, -20], [14, 178]] } as Prop] : [])] })
  }
  if (FROM[w]) return { ...m, p: [...p.filter(x => !inHand(x) && !line(x)), ...mark([FROM[w]!])] }
  if (w === 'cable') return { ...m, p: [...p.filter(x => !inHand(x) && !line(x)), ...mark([{ k: 'cable', x: m.c?.[0] ?? 190, y: m.c?.[1] ?? 172 }])] }
  if (w === 'band' || w === 'underBand') { const f = m.k[0]!.f; return { ...m, p: [...p.filter(x => !inHand(x) && !line(x)), { k: 'band', x: m.c?.[0] ?? f[0], y: m.c?.[1] ?? 176, ...(front && !solo ? { both: true } : {}), ...(solo ? { one: true } : {}) }] } }
  if (ON[w]) return { ...m, p: [...(w.startsWith('hip') ? p.filter(x => !(x.k === 'bar' && x.at === 'hips')) : w === 'footCable' || w.startsWith('footBand') ? p.filter(x => x.k !== 'pad' && x.k !== 'cable') : p), ON[w]!] }
  switch (w) {
    case 'one': return pose(x => x.b ? x : { ...x, b: front ? [x.h[0] - 24, x.h[1] - 2] : [x.h[0] + (x.t < -40 ? 14 : 8), x.h[1] - (x.t < -40 ? 16 : 6)], e2: front ? -1 : 1 }, { p: p.map(x => inHand(x) || line(x) ? { ...x, one: true } as Prop : x) })
    case 'alt': { const [a, b] = [m.k[0]!, m.k.at(-1)!]; return { ...m, loop: true, s: (m.s ?? 1.1) * 0.85, p: p.map(x => x.k === 'db' || x.k === 'kb' ? { ...x, pair: true } : x), k: [{ ...a, b: a.b ?? (front ? [200 - a.a[0], a.a[1]] : a.a) }, { ...a, ...b, b: front ? [200 - a.a[0], a.a[1]] : a.a }, { ...a, b: front ? [200 - a.a[0], a.a[1]] : a.a }, { ...a, a: a.a, b: front ? [200 - b.a[0], b.a[1]] : b.a }] } }
    // The other foot rests: where it started when the feet move, off the floor when they are planted.
    case 'leg': { const k0 = m.k[0]!, moves = m.k.every(x => Math.abs(x.h[0] - k0.h[0]) < 40) && m.k.some(x => Math.hypot(x.f[0] - k0.f[0], x.f[1] - k0.f[1]) > 8); return pose(x => ({ ...x, g: moves ? k0.f : x.t < -40 ? [x.h[0] + 78, x.h[1] - 8] : [x.h[0] + 26, Math.min(162, x.h[1] + 62)], fa2: moves ? k0.fa ?? 0 : x.t < -40 ? -60 : 10, n2: -1 })) }
    case 'pause': return { ...m, k: m.stop ? [m.k[0]!, m.stop, m.stop, m.k.at(-1)!] : m.low ? [m.k[0]!, ...m.k] : [...m.k, m.k.at(-1)!] }
    case 'heels': return pose(x => ({ ...x, f: [x.f[0], x.f[1] - 5], g: x.g && [x.g[0], x.g[1] - 5], fa: 18, fa2: 18 }), { p: [...p, { k: 'box', x: m.k[0]!.f[0] - 8, y: 174, w: 14, h: 6 }] })
    case 'def': { const f = m.k[0]!.f, up = (q: P): P => [q[0], q[1] - 12]; return pose(x => ({ ...x, h: up(x.h), f: up(x.f), ...(x.g ? { g: Math.abs(x.g[0] - x.f[0]) < 20 ? up(x.g) : x.g } : {}), a: x.a[1] > 138 ? x.a : up(x.a), ...(x.b ? { b: x.b[1] > 138 ? x.b : up(x.b) } : {}) }), { p: [...p, { k: 'box', x: f[0] - 14, y: 168, w: 38, h: 12 }, ...(front ? [{ k: 'box', x: 200 - f[0] - 24, y: 168, w: 38, h: 12 } as Prop] : [])] }) }
  }
  return m
}
const cache = new Map<string, Move | null>()
export function moveOf(anim: string | undefined): Move | null {
  if (!anim) return null
  let m = cache.get(anim)
  if (m === undefined) {
    const [base, ...words] = anim.split('+'), at = Object.hasOwn(ALL_MOVES, base!) ? ALL_MOVES[base!]! : null
    // One arm goes last: it needs to know what is in the hand.
    m = at && words.sort((a, b) => +(a === 'one') - +(b === 'one')).reduce(apply, at); cache.set(anim, m)
  }
  return m
}
