// "curl+bar+one" is the curl with a bar in the near hand only: one drawn move serves its variants.
import { MOVES } from './moves.ts'
import { MORE } from './more.ts'
import { CORE } from './moves-core.ts'
import { LEGS } from './moves-legs.ts'
import { MOBILITY } from './moves-mobility.ts'
import { POWER } from './moves-power.ts'
import { PULL } from './moves-pull.ts'
import { PUSH } from './moves-push.ts'
import { poseAt } from './rig.ts'
import type { Move, P, Pose, Prop } from './types.ts'

export const ALL_MOVES: Record<string, Move> = { ...MOVES, ...PUSH, ...PULL, ...LEGS, ...CORE, ...POWER, ...MOBILITY, ...MORE }
/** The moves that come after the app has opened. */
export const addMoves = (m: Record<string, Move>) => { Object.assign(ALL_MOVES, m); cache.clear() }
const rad = Math.PI / 180, T = 52
export const shoulder = (p: Pose): P => [p.h[0] + T * Math.sin(p.t * rad), p.h[1] - T * Math.cos(p.t * rad)]
const inHand = (p: Prop) => ['bar', 'db', 'kb', 'plate', 'ball', 'club', 'mace', 'stick', 'bag'].includes(p.k) && (!('at' in p) || !p.at || p.at === 'hands')
const line = (p: Prop) => (p.k === 'cable' || p.k === 'band') && (!p.to || p.to === 'hands')
const HAND: Record<string, Prop[]> = { bar: [{ k: 'bar' }], ez: [{ k: 'bar', r: 6 }], smith: [{ k: 'bar', r: 8 }], db: [{ k: 'db' }], db1: [{ k: 'db', at: 'mid' }], kb: [{ k: 'kb', both: true }], plate: [{ k: 'plate', r: 11 }], ball: [{ k: 'plate', r: 11 }], sand: [{ k: 'bag' }], club: [{ k: 'club' }], mace: [{ k: 'mace' }], stick: [{ k: 'stick' }], rod: [{ k: 'bar', r: 4 }], none: [] }
/** Where each kind of cable or band is fixed. */
const FROM: Record<string, Prop> = {
  low: { k: 'cable', x: 190, y: 172 }, lowFar: { k: 'cable', x: 14, y: 172, one: true }, mid: { k: 'cable', x: 194, y: 92 }, high: { k: 'cable', x: 150, y: -22 }, lowRear: { k: 'cable', x: 6, y: 172 }, rear: { k: 'cable', x: 6, y: 70 },
  bandRear: { k: 'band', x: 6, y: 70 }, faceBand: { k: 'band', x: 194, y: 40 }, highBand: { k: 'band', x: 122, y: -22 }, sideBand: { k: 'band', x: 188, y: 44, both: true }, lowBand: { k: 'band', x: 64, y: 176 },
  lowRearBand: { k: 'band', x: 6, y: 172 }, highRearBand: { k: 'band', x: 6, y: -20 }, rearBandUp: { k: 'band', x: 6, y: 34 }, lowSideBand: { k: 'band', x: 186, y: 172, both: true }, highSideBand1: { k: 'band', x: 190, y: 0 }, highSideBand: { k: 'band', x: 184, y: -16, both: true }, lowSideBand1: { k: 'band', x: 190, y: 172 }, midBand: { k: 'band', x: 194, y: 70 }, lowFootBand: { k: 'band', x: 150, y: 172 },
}
const ON: Record<string, Prop> = {
  footBand: { k: 'band', x: 98, y: -2, to: 'foot' }, footBandLow: { k: 'band', x: 6, y: 172, to: 'foot' }, footBandSide: { k: 'band', x: 14, y: 172, to: 'foot' }, footCable: { k: 'cable', x: 8, y: 172, to: 'foot' }, footDb: { k: 'db', at: 'foot' }, footKb: { k: 'kb', at: 'foot' },
  neckBand: { k: 'band', x: 96, y: 176, to: 'shoulder' }, kneeBand: { k: 'ring' }, hipDb: { k: 'db', at: 'hips' }, hipKb: { k: 'kb', at: 'hips' }, hipPlate: { k: 'plate', at: 'hips', r: 11 }, hipBand: { k: 'band', x: 100, y: 178, to: 'hips' }, kneeBar: { k: 'bar', at: 'knee', r: 11 }, slide: { k: 'tray', on: 'foot' }, slides: { k: 'tray', on: 'both' }, slideFar: { k: 'tray', on: 'far' }, slideHand: { k: 'tray', on: 'hands' }, hipCable: { k: 'cable', x: 6, y: 150, to: 'hips' }, hipBandRear: { k: 'band', x: 4, y: 100, to: 'hips' }, hipBandFront: { k: 'band', x: 196, y: 150, to: 'hips' }, hipBandSide: { k: 'band', x: 6, y: 110, to: 'hips' }, footBandLowR: { k: 'band', x: 196, y: 172, to: 'foot' }, footCableR: { k: 'cable', x: 196, y: 172, to: 'foot' }, feetBand: { k: 'tray', on: 'both', w: 16 }, barHang: { k: 'bar', r: 12 }, barFix: { k: 'line', pts: [[60, 28], [140, 28]] }, sideBar: { k: 'bar', r: 14 }, neckBandLow: { k: 'band', x: 60, y: 176, to: 'shoulder' },
  handBand: { k: 'band', x: 96, y: 176 }, topBand: { k: 'band', x: 100, y: -30 }, bodyBand: { k: 'band', x: 104, y: -30, to: 'hips' }, backBand: { k: 'band', x: 150, y: 174, to: 'shoulder' }, overHips: { k: 'band', x: 104, y: 178, to: 'hips' }, floorBag: { k: 'box', x: 152, y: 162, w: 36, h: 18 }, floorBar: { k: 'wheelBig', x: 176, y: 164, r: 15 }, strapsTop: { k: 'cable', x: 120, y: -30, both: true }, farStrap: { k: 'cable', x: 44, y: -28, to: 'far' }, elbowStraps: { k: 'cable', x: 98, y: -30, to: 'shoulder' }, hangKb: { k: 'kb' },
  legCuff: { k: 'pad', on: 'calf', r: 5 }, bagUp: { k: 'bag', at: 'shoulder' }, ruckUp: { k: 'pad', on: 'back', r: 12 },
}
/** The upper body of a standing move, on other legs. Seen from the side or from the front. */
function onto(m: Move, dx: number, dy: number, legs: (x: Pose) => Partial<Pose>, p: Prop[] = []): Move {
  const to = (q: P): P => [q[0] + dx, q[1] + dy]
  return { ...m, p: [...p, ...(m.p ?? [])], k: m.k.map(x => ({ ...x, h: to(x.h), a: to(x.a), ...(x.b ? { b: to(x.b) } : {}), ...(x.el ? { el: to(x.el) } : {}), ...(x.el2 ? { el2: to(x.el2) } : {}), n: undefined, n2: undefined, fa: 0, fa2: 0, g: undefined, ...legs(x) }) as Pose) }
}
const between = (m: Move, t: number) => poseAt(m, t * (m.k.length - 1)), flatHips = (x: Pose) => 91 + (x.h[1] - 91) * 0.25
function apply(m: Move, w: string): Move {
  const p = m.p ?? [], front = m.v === 'front', pose = (f: (x: Pose, i: number) => Pose, extra: Partial<Move> = {}): Move => ({ ...m, ...extra, k: m.k.map(f) })
  // Something held in one hand only stays in that hand.
  const solo = p.some(x => 'one' in x && x.one), mark = (l: Prop[]) => solo ? l.map(x => inHand(x) || line(x) ? { ...x, one: true } as Prop : x) : l
  if (m.onHips && ['bar', 'db1', 'band'].includes(w)) return { ...m, p: [...p, w === 'bar' ? { k: 'bar', at: 'hips', r: 15 } : ON[w === 'band' ? 'hipBand' : 'hipDb']!] }
  // Safety bar, cambered bar… : the bar is already on the back or in the elbows.
  if (w === 'bar' && p.some(x => x.k === 'bar' && x.at)) return m
  if (w === 'db1' && p.some(x => x.k === 'bar' && x.at === 'hips')) return apply(m, 'hipDb')
  if (HAND[w]) {
    const rest = p.filter(x => !inHand(x) && !line(x) && !(w === 'none' && (x.k === 'cable' || x.k === 'skip')))
    if (w === 'none' || !m.onBack || !['bar', 'smith'].includes(w)) {
      // A bar already across the back or the hips stays there when only the machine changes.
      if (w === 'smith' && p.some(x => x.k === 'bar' && x.at)) return { ...m, p: [...p, { k: 'line', pts: [[14, -20], [14, 178]] }] }
      return { ...m, p: [...rest.filter(x => (w !== 'none' || !((x.k === 'bar' || x.k === 'plate' || x.k === 'db' || x.k === 'kb') && x.at)) && !(w === 'sand' && x.k === 'bar')), ...mark(w === 'kb' && front && m.k.every(x => x.b ? Math.abs(x.a[0] - x.b[0]) < 24 : x.a[0] < 112) ? [{ k: 'kb', at: 'mid' }] : HAND[w]!), ...(w === 'smith' && !front ? [{ k: 'line', pts: [[14, -20], [14, 178]] } as Prop] : [])] }
    }
    return pose(x => { const s = shoulder(x); return { ...x, a: front ? [s[0] + 34, s[1] + 2] : [s[0] + 7, s[1] + 4], ...(front ? { b: [s[0] - 34, s[1] + 2] as P } : {}), e: 1 } }, { p: [...rest, front ? { k: 'bar' } : { k: 'bar', at: 'back', r: 14 }, ...(w === 'smith' ? [{ k: 'line', pts: [[14, -20], [14, 178]] } as Prop] : [])] })
  }
  if (FROM[w]) return { ...m, p: [...p.filter(x => !inHand(x) && !line(x)), ...mark([FROM[w]!])] }
  if (w === 'cable') return { ...m, p: [...p.filter(x => !inHand(x) && !line(x)), ...mark([{ k: 'cable', x: m.c?.[0] ?? 190, y: m.c?.[1] ?? 172 }])] }
  if (w === 'band' || w === 'underBand') { const f = m.k[0]!.f; return { ...m, p: [...p.filter(x => !inHand(x) && !line(x)), { k: 'band', x: m.c?.[0] ?? f[0], y: m.c?.[1] ?? 176, ...(front && !solo ? { both: true } : {}), ...(solo ? { one: true } : {}) }] } }
  if (ON[w]) return { ...m, p: [...(['hipDb', 'hipKb', 'hipPlate', 'hipBand'].includes(w) ? p.filter(x => !(x.k === 'bar' && x.at === 'hips')) : w.startsWith('footCable') || w.startsWith('footBand') ? p.filter(x => x.k !== 'pad' && x.k !== 'cable') : w === 'neckBand' ? p.filter(x => !(x.k === 'bar' && x.at === 'back')) : p), ON[w]!] }
  switch (w) {
    case 'one': return pose(x => x.b ? x : { ...x, b: front ? [x.h[0] - 24, x.h[1] - 2] : [x.h[0] + (x.t < -40 ? 14 : 8), x.h[1] - (x.t < -40 ? 16 : 6)], e2: front ? -1 : 1 }, { p: p.map(x => inHand(x) || line(x) ? { ...x, one: true } as Prop : x) })
    case 'alt': { const [a, b] = [m.k[0]!, m.k.at(-1)!]; return { ...m, loop: true, s: (m.s ?? 1.1) * 0.85, p: p.map(x => x.k === 'db' || x.k === 'kb' ? { ...x, pair: true } : x), k: [{ ...a, b: a.b ?? (front ? [200 - a.a[0], a.a[1]] : a.a) }, { ...a, ...b, b: front ? [200 - a.a[0], a.a[1]] : a.a }, { ...a, b: front ? [200 - a.a[0], a.a[1]] : a.a }, { ...a, a: a.a, b: front ? [200 - b.a[0], b.a[1]] : b.a }] } }
    case 'kneel': return front ? onto(m, 0, 38, x => ({ h: [x.h[0], 129], f: [x.h[0] + 11, 172], kl: 2 })) : onto(m, -8, 38, x => ({ h: [x.h[0] - 8, flatHips(x) + 38], f: [x.h[0] - 51, 172], fa: 85, fa2: 85 }))
    case 'halfk': return front ? onto(m, 0, 38, x => ({ h: [x.h[0], 129], f: [x.h[0] + 16, 176], kl: 1 })) : onto(m, -4, 41, x => ({ h: [x.h[0] - 4, flatHips(x) + 41], f: [x.h[0] + 30, 176], g: [x.h[0] - 38, 170], fa2: 55 }))
    case 'seat': return front ? onto(m, 0, 27, x => ({ h: [x.h[0], 118], f: [x.h[0] + 16, 176] }), [{ k: 'box', x: 80, y: 126, w: 40, h: 8 }]) : onto(m, -12, 41, x => ({ h: [x.h[0] - 12, flatHips(x) + 41], f: [x.h[0] + 28, 176] }), [{ k: 'bench', x: 82, y: 140, w: 34 }])
    case 'sitball': return front ? onto(m, 0, 27, x => ({ h: [x.h[0], 118], f: [x.h[0] + 22, 176] }), [{ k: 'wheelBig', x: 100, y: 152, r: 25 }]) : onto(m, -12, 39, x => ({ h: [x.h[0] - 12, flatHips(x) + 39], f: [x.h[0] + 28, 176] }), [{ k: 'wheelBig', x: 82, y: 158, r: 21 }])
    case 'split': return front ? m : pose(x => ({ ...x, h: [x.h[0], x.h[1] + 4], f: [x.h[0] + 24, 176], g: [x.h[0] - 28, 174], fa: 0, fa2: 22 }))
    case 'bst': return pose(x => ({ ...x, g: front ? [200 - x.f[0], x.f[1] - 5] : [x.f[0] - 26, 173], fa2: 45 }))
    case 'dome': case 'domeUp': { const up = (q: P): P => [q[0], q[1] - 14], c = m.k[0]!.f[0]; return pose(x => ({ ...x, h: up(x.h), a: up(x.a), f: up(x.f), ...(x.b ? { b: up(x.b) } : {}), ...(x.g ? { g: up(x.g) } : {}), ...(x.el ? { el: up(x.el) } : {}), ...(x.el2 ? { el2: up(x.el2) } : {}) }), { p: [...p, { k: 'dome', x: front ? 100 : c + 4, y: 180, up: w === 'domeUp' }] }) }
    case 'tempo': return { ...m, s: (m.s ?? 1.1) * 1.8 }
    case 'fast': return { ...m, s: (m.s ?? 1.1) * 0.6 }
    case 'half1': return { ...m, k: [m.k[0]!, m.k.at(-1)!, between(m, 0.5), m.k.at(-1)!] }
    case 'pulse': return { ...m, s: 0.45, k: [between(m, 0.72), m.k.at(-1)!] }
    // Half of the way: the upper half is the one where the hands and the hips are higher.
    case 'top': case 'bot': { const a = m.k[0]!, b = m.k.at(-1)!, down = a.h[1] + a.a[1] < b.h[1] + b.a[1]; return { ...m, k: down === (w === 'top') ? [a, between(m, 0.5)] : [between(m, 0.5), b] } }
    // The other foot rests: where it started when the feet move, off the floor when they are planted.
    case 'leg': { const k0 = m.k[0]!, moves = m.k.every(x => Math.abs(x.h[0] - k0.h[0]) < 40) && m.k.some(x => Math.hypot(x.f[0] - k0.f[0], x.f[1] - k0.f[1]) > 8); return pose(x => ({ ...x, g: moves ? k0.f : x.t < -40 ? [x.h[0] + 78, x.h[1] - 8] : [x.h[0] + 26, Math.min(162, x.h[1] + 62)], fa2: moves ? k0.fa ?? 0 : x.t < -40 ? -60 : 10, n2: -1 })) }
    case 'pause': return { ...m, k: m.stop ? [m.k[0]!, m.stop, m.stop, m.k.at(-1)!] : m.low ? [m.k[0]!, ...m.k] : [...m.k, m.k.at(-1)!] }
    case 'heels': return pose(x => ({ ...x, f: [x.f[0], x.f[1] - 5], g: x.g && [x.g[0], x.g[1] - 5], fa: 18, fa2: 18 }), { p: [...p, { k: 'box', x: m.k[0]!.f[0] - 8, y: 174, w: 14, h: 6 }] })
    case 'def': { const f = m.k[0]!.f, up = (q: P): P => [q[0], q[1] - 12]; return pose(x => ({ ...x, h: up(x.h), f: up(x.f), ...(x.g ? { g: Math.abs(x.g[0] - x.f[0]) < 20 ? up(x.g) : x.g } : {}), a: x.a[1] > 138 ? x.a : up(x.a), ...(x.b ? { b: x.b[1] > 138 ? x.b : up(x.b) } : {}) }), { p: [...p, { k: 'box', x: f[0] - 14, y: 168, w: 38, h: 12 }, ...(front ? [{ k: 'box', x: 200 - f[0] - 24, y: 168, w: 38, h: 12 } as Prop] : [])] }) }
  }
  return m
}
const LATE = ['one', 'leg', 'pause', 'top', 'bot', 'half1', 'pulse', 'tempo', 'fast'], rank = (w: string) => LATE.indexOf(w)
/** Every word that can follow a move; a test checks that no other is used. */
export const WORDS = new Set([...Object.keys(HAND), ...Object.keys(FROM), ...Object.keys(ON), 'cable', 'band', 'underBand', 'kneel', 'halfk', 'seat', 'sitball', 'split', 'bst', 'dome', 'domeUp', 'alt', 'heels', 'def', ...['one', 'leg', 'pause', 'top', 'bot', 'half1', 'pulse', 'tempo', 'fast']])
const cache = new Map<string, Move | null>()
export function moveOf(anim: string | undefined): Move | null {
  if (!anim) return null
  let m = cache.get(anim)
  if (m === undefined) {
    const [base, ...words] = anim.split('+'), at = Object.hasOwn(ALL_MOVES, base!) ? ALL_MOVES[base!]! : null
    // The way of doing it goes last: one arm needs to know what is in the hand, half of the way where the body is.
    m = at && words.sort((a, b) => rank(a) - rank(b)).reduce(apply, at); cache.set(anim, m)
  }
  return m
}
