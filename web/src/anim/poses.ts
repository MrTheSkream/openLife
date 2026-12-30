// What the later moves are made of: usual positions, things to hold, and ways to change a move that is already drawn.
import { F, MOVES, floor, four, front as facing, hinge, legs, push, sit, stand } from './moves.ts'
import { CORE } from './moves-core.ts'
import { LEGS, hold } from './moves-legs.ts'
import { MOBILITY } from './moves-mobility.ts'
import { POWER } from './moves-power.ts'
import { PULL } from './moves-pull.ts'
import { PUSH, above as over, benchTop, seatF, sitF as sitting } from './moves-push.ts'
import type { Move, P, Pose, Prop } from './types.ts'

export { F, PD, PU, flatBench, floor, four, hang, hinge, inc, incBench, legs, lie, push, rail, seat, sit, splitDown, splitUp, stand } from './moves.ts'
export { benchTop, hold, seatF }
export type { Move, P, Pose, Prop } from './types.ts'
const SEEN = { ...MOVES, ...PUSH, ...PULL, ...LEGS, ...CORE, ...POWER, ...MOBILITY } as Record<string, Move>
/** A move that is already drawn. */
export const X = (name: string): Move => { const m = SEEN[name]; if (!m) throw new Error(`no move ${name}`); return m }
type O = Partial<Pose>
// Poses made to be seen from the front or from above say so themselves.
const FRONT = new WeakSet<Pose>(), ABOVE = new WeakSet<Pose>(), tag = (w: WeakSet<Pose>, p: Pose) => { w.add(p); if (w === ABOVE) FRONT.add(p); return p }
export const front = (a: P, o: O = {}): Pose => tag(FRONT, facing(a, o)), sitF = (a: P, o: O = {}): Pose => tag(FRONT, sitting(a, o)), above = (a: P, o: O = {}): Pose => tag(ABOVE, over(a, o)), top = (a: P, o: O = {}): Pose => tag(ABOVE, { h: [100, 98], t: 0, a, f: [108, 180], e: 1, ...o })
export const mv = (p: Prop[], k: Pose[], o: Partial<Move> = {}): Move => {
  const v = o.v ?? (k.some(x => FRONT.has(x)) ? 'front' : undefined), m = (q: P): P => [200 - q[0], q[1]], [arms, feet] = [k.some(x => x.b), k.some(x => x.g)]
  // Facing us, a pose that says nothing of the other side is symmetrical, even next to one that is not.
  return { ...(p.length ? { p } : {}), ...(v ? { v } : {}), ...(k.some(x => ABOVE.has(x)) ? { top: true } : {}), k: v !== 'front' ? k : k.map(x => ({ ...x, ...(arms && !x.b ? { b: m(x.a), ...(x.el ? { el2: m(x.el) } : {}) } : {}), ...(feet && !x.g ? { g: m(x.f) } : {}) })), ...o }
}
export const to = (m: Move, f: (x: Pose, i: number) => O, o: Partial<Move> = {}): Move => ({ ...m, ...o, k: m.k.map((x, i) => ({ ...x, ...f(x, i) })) })
export const add = (m: Move, ...p: Prop[]): Move => ({ ...m, p: [...(m.p ?? []), ...p] }), rev = (m: Move): Move => ({ ...m, k: [...m.k].reverse() }), only = (m: Move, ...i: number[]): Move => ({ ...m, k: i.map(j => m.k.at(j)!) })
export const still = (p: Pose, dy = 1): Pose[] => [p, { ...p, h: [p.h[0], p.h[1] + dy] }], keep = (p: Prop[], x: Pose, o: Partial<Move> = {}): Move => mv(p, still(x), { s: 2, ...o })
export const at = (p: Pose, dx: number, dy = 0): Pose => { const m = (q: P): P => [q[0] + dx, q[1] + dy]; return { ...p, h: m(p.h), a: m(p.a), f: m(p.f), ...(p.b ? { b: m(p.b) } : {}), ...(p.g ? { g: m(p.g) } : {}), ...(p.el ? { el: m(p.el) } : {}), ...(p.el2 ? { el2: m(p.el2) } : {}) } }
export const shift = (m: Move, dx: number, dy = 0): Move => ({ ...m, k: m.k.map(p => at(p, dx, dy)) })
// Gear
export const box = (x: number, y: number, w = 40): Prop => ({ k: 'box', x, y, w, h: 180 - y }), wall = (x: number): Prop => ({ k: 'wall', x }), ln = (...pts: P[]): Prop => ({ k: 'line', pts }), wheel = (x: number, y: number, r: number): Prop => ({ k: 'wheelBig', x, y, r }), dome = (x: number, up = false): Prop => ({ k: 'dome', x, y: 180, up })
export const cab = (x: number, y: number, o: object = {}): Prop => ({ k: 'cable', x, y, ...o }) as Prop, band = (x: number, y: number, o: object = {}): Prop => ({ k: 'band', x, y, ...o }) as Prop
export const DB: Prop = { k: 'db' }, KB: Prop = { k: 'kb' }, BAR: Prop = { k: 'bar' }, BIG: Prop = { k: 'bar', r: 18 }, ROD: Prop = { k: 'bar', r: 4 }, PLATE: Prop = { k: 'plate', r: 11 }, BAG: Prop = { k: 'bag' }, LOG: Prop = { k: 'bar', r: 11 }, STONE: Prop = { k: 'plate', r: 17 }, BALL: Prop = { k: 'plate', r: 11 }, ONBACK: Prop = { k: 'bar', at: 'back', r: 15 }, LEV: Prop = { k: 'lever', x: 194, y: 178 }, LM: Prop[] = [LEV, { k: 'bar', r: 6 }], MB: Prop = { k: 'ring' }, SLED: Prop = box(150, 156, 40)
export const water: Prop = ln([0, 74], [200, 74]), chest: Prop = ln([0, 66], [200, 66])
// Positions
export const kneel = (a: P, o: O = {}): Pose => four({ t: 0, a, ...o }), half = (a: P, o: O = {}): Pose => ({ h: [92, 132], t: 2, a, b: [100, 126], f: [126, F], g: [58, 170], fa2: 55, e2: 1, ...o })
export const flat = (o: O = {}): Pose => floor({ a: [104, 174], f: [188, 170], g: [188, 170], fa: -60, fa2: -60, e: -1, ...o }), prone = (o: O = {}): Pose => ({ h: [92, 170], t: 88, a: [156, 172], f: [8, 172], n: 1, fa: 90, e: 1, ...o }), side = (o: O = {}): Pose => ({ h: [106, 166], t: -84, e: -1, a: [106, 170], b: [30, 172], f: [188, 170], g: [188, 174], fa: 20, ...o })
export const sitFl = (t: number, a: P, o: O = {}): Pose => ({ h: [76, 168], t, a, f: [160, 172], fa: -70, ...o }), chair = (a: P, o: O = {}): Pose => sit(a, o), CHAIR: Prop[] = [{ k: 'bench', x: 82, y: 140, w: 34 }, ln([66, 80], [66, 140])]
export const ffour = (o: O = {}): Pose => four(o), tab = (o: O = {}): Pose => floor({ a: [104, 174], f: [142, 128], g: [142, 128], ...o }), bridge = (o: O = {}): Pose => floor({ h: [98, 146], t: -114, a: [104, 174], f: [138, F], ...o })
export const plank = (o: O = {}): Pose => push([93, 156], 79, [171, 174], { f: [8, 172], g: [8, 172], ...o }), sideP = (o: O = {}): Pose => ({ h: [92, 150], t: 72, a: [156, 174], b: [138, 82], f: [12, 172], e: 1, e2: -1, ...o })
export const guard = (o: O = {}): Pose => stand({ t: 6, a: [118, 34], b: [114, 44], f: [82, F], g: [112, F], ...o })
export const SQ: Pose[] = [stand({ ...legs }), { h: [74, 140], t: 18, a: [0, 0], ...legs }], SQB: Pose[] = [stand({ ...legs }), { h: [70, 138], t: 32, a: [146, 92], ...legs }]
export const LU = X('lunge').k, RE = X('lungeReverse').k, SP = X('splitSquat').k, WK = X('lungeWalk').k, BU = X('bulgarian').k, ST = X('stepUp').k, FM = X('farmer').k, DL = X('deadlift').k, RD = X('rdl').k, RUN = X('run').k, WALK = X('walk').k
/** The same legs with the hands somewhere else, and what they hold. */
export const H = (k: Pose[], how: Parameters<typeof hold>[1], ...p: Prop[]): Move => mv(p, hold(k, how))
/** One hand carries, the other hangs or helps. */
export const solo = (k: Pose[], free: (p: Pose) => P = p => [p.h[0] + 6, p.h[1] - 4]): Pose[] => k.map(p => ({ ...p, b: free(p), e2: 1 }))
export const S = 1.8, hingeA = hinge
