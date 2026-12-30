import type { Muscle } from '@openlife/shared/schema.ts'
import { ARM, BACK, DELT, EAR, EARS, FACE, FINGERS, FIST, FLAT, FOOT, FOREARM, FRINGE, FRONT, HAIR, HEAD, HEEL, HIP, KNEE, KNEECAP, KNUCKLES, Layer, NAPE, OPEN, SHANK, SHOE, SOLE, THIGH, TRUNK, type Lit } from './body.ts'
import { gear } from './gear.ts'
import { add, blob, circle, clamp, curve, mid, precision, R, smooth, type Frame, type Seg } from './shape.ts'
import type { Move, P, Pose, Prop } from './types.ts'

export type { Seg } from './shape.ts'
const T = 52, UA = 29, FA = 27, TH = 43, SH = 43

/** Two bones from `a` towards `b`: the joint between them, and where the end really gets to. */
function solve(a: P, b: P, l1: number, l2: number, side: number): [P, P] {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 0.001
  const max = l1 + l2 - 0.05, min = Math.abs(l1 - l2) + 6
  const k = d > max ? max / d : d < min ? min / d : 1
  dx *= k; dy *= k; d *= k
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), off = Math.sqrt(Math.max(0, l1 * l1 - along * along)) * side
  return [[a[0] + dx / d * along - dy / d * off, a[1] + dy / d * along + dx / d * off], [a[0] + dx, a[1] + dy]]
}
const ease = (t: number) => t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
const num = (a: number, b: number, t: number) => a + (b - a) * t
/** Where the elbow is when a pose does not say, so that it can glide to one that does. */
function elbow(m: Move, p: Pose, far: boolean): P {
  const h = far ? p.b ?? (m.v === 'front' ? [200 - p.a[0], p.a[1]] as P : p.a) : p.a, x = Math.sin(p.t * R), y = -Math.cos(p.t * R), top = add(p.h, x * T, y * T)
  if (m.v !== 'front') return solve(top, h, UA, FA, (far ? p.e2 : undefined) ?? p.e ?? 1)[0]
  return solve(far ? add(top, y * 17, -x * 17 + 3) : add(top, -y * 17, x * 17 + 3), h, UA, FA, (p.e ?? -1) * (far ? -1 : 1))[0]
}
/** Facing us, a pose that says nothing of the other side is symmetrical. */
const other = (m: Move, q: P): P => m.v === 'front' ? [200 - q[0], q[1]] : q
/** `phase` counts poses: 1.5 is halfway between the second and the third. */
export function poseAt(m: Move, phase: number): Pose {
  const i = Math.floor(phase) % m.k.length, a = m.k[i]!, b = m.k[(i + 1) % m.k.length]!, t = ease(phase % 1)
  const pt = (x: P | undefined, y: P | undefined, dx: P, dy: P) => x || y ? mid(x ?? dx, y ?? dy, t) : undefined
  // A joint that changes side comes through the middle, as if it turned towards us.
  const late = t < 0.5 ? a : b, E = m.v === 'front' ? -1 : 1, side = (x: number, y: number) => num(x, y, t) as 1 | -1
  return {
    h: mid(a.h, b.h, t), t: num(a.t, b.t, t), a: mid(a.a, b.a, t), b: pt(a.b, b.b, other(m, a.a), other(m, b.a))!, f: mid(a.f, b.f, t), g: pt(a.g, b.g, other(m, a.f), other(m, b.f))!,
    hd: num(a.hd ?? 0, b.hd ?? 0, t), fa: num(a.fa ?? 0, b.fa ?? 0, t), fa2: num(a.fa2 ?? a.fa ?? 0, b.fa2 ?? b.fa ?? 0, t),
    ...(a.el || b.el ? { el: mid(a.el ?? elbow(m, a, false), b.el ?? elbow(m, b, false), t) } : {}), ...(a.el2 || b.el2 ? { el2: mid(a.el2 ?? elbow(m, a, true), b.el2 ?? elbow(m, b, true), t) } : {}),
    ...(late.kl ? { kl: late.kl } : {}), e: side(a.e ?? E, b.e ?? E), e2: side(a.e2 ?? a.e ?? E, b.e2 ?? b.e ?? E), n: side(a.n ?? -1, b.n ?? -1), n2: side(a.n2 ?? a.n ?? -1, b.n2 ?? b.n ?? -1),
  }
}

/** From one joint to the next: x across (+ on the side of `flip`), y along. `up` and `down` swell the muscles of each side. */
function bone(a: P, b: P, L: number, flip = 1, up = 0, down = 0): Frame {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.01, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, k = l / L
  return (x, y) => { const v = y / L, s = v > 0 && v < 1 ? x * (1 + (x > 0 ? up : down) * 4 * v * (1 - v)) * flip : x * flip, t = v <= 0 ? y : v >= 1 ? l + y - L : y * k; return [a[0] + ux * t + uy * s, a[1] + uy * t - ux * s] }
}
/** How far a joint is closed, from -180 to 180: + when the second bone folds to the front of the first. */
const fold = (a: P, b: P, c: P) => { const x = b[0] - a[0], y = b[1] - a[1], u = c[0] - b[0], v = c[1] - b[1]; return Math.atan2(y * u - x * v, x * u + y * v) / R }
/** A knee only folds one way. Poses only say on which side the joint is, so one that would fold the wrong way straightens, then folds the right way. */
function leg(hip: P, up: P, f: P, side: number, face: number, m: Move): [P, P] {
  const [k, a] = solve(hip, f, TH, SH, side), wrong = fold(hip, k, a) * face, c = mid(hip, a, 0.5), far: P = [2 * c[0] - k[0], 2 * c[1] - k[1]]
  // …unless that would pull the thigh far behind the back, or through the belly.
  const at = fold(up, hip, far) * face, w = wrong > 0 ? (1 + smooth(wrong, 26, 54)) * smooth(at, -75, -45) * (1 - smooth(at, 142, 166)) - 1 : -1
  return [dry([c[0] - (k[0] - c[0]) * w, c[1] - (k[1] - c[1]) * w], 175, a, m), a]
}
/** Knees and elbows do not go through the floor. */
const dry = (q: P, y: number, end: P, m: Move): P => m.top || q[1] < y || end[1] > 186 ? q : [q[0], y]
/** Lying with the head on the left and the knees folding upwards: face down. Every other figure looks to the right, or up when it lies. */
const prone = (m: Move) => m.k.every(p => p.t < -60 && p.t > -120) && m.k.some(p => { const [k, a] = solve(p.h, p.f, TH, SH, p.n ?? -1); return fold(p.h, k, a) > 60 })
const axes = (p: P, deg: number): Frame => { const s = Math.sin(deg * R), c = Math.cos(deg * R); return (x, y) => [p[0] + c * x + s * y, p[1] + s * x - c * y] }

const HELD = ['bar', 'db', 'kb', 'plate', 'club', 'mace', 'stick', 'bag', 'wheel', 'lever', 'pole', 'skip', 'rail'], BEHIND: Muscle[] = ['lats', 'upperBack', 'lowerBack', 'rearDelts', 'glutes', 'hamstrings', 'triceps', 'calves', 'traps']
const near = (p: P, a: P, b: P) => { const x = b[0] - a[0], y = b[1] - a[1], t = clamp(((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1)); return Math.hypot(a[0] + x * t - p[0], a[1] + y * t - p[1]) }
/** Something to close the hands on. */
const grips = (m: Move) => (m.p ?? []).some(p => HELD.includes(p.k) && (!('at' in p) || !p.at || p.at === 'hands' || p.at === 'mid' || p.k === 'bar' && p.at === 'back') || (p.k === 'cable' || p.k === 'band') && (!p.to || p.to === 'hands' || p.to === 'hand2') || p.k === 'line' && m.k.some(k => p.pts.some((q, i) => i > 0 && near(k.a, p.pts[i - 1]!, q) < 5)))
/** A move filmed from the front is shown from behind when everything it works first is on the back of the body. */
export const fromBehind = (m: Move, primary: readonly Muscle[]) => m.v === 'front' && primary.length > 0 && primary.every(x => BEHIND.includes(x))
/** Height of what an open hand lies on: the ground, a box or a flat bench. */
function under(m: Move, h: P): number | null {
  if (m.top) return null
  for (const p of m.p ?? []) if (p.k === 'box' || p.k === 'bench' && !p.a) { const x = p.k === 'box' ? p.x + p.w / 2 : p.x, y = p.k === 'box' ? p.y : p.y - 3; if (Math.abs(h[0] - x) < p.w / 2 + 5 && Math.abs(h[1] - y) < 9) return y }
  return h[1] > 160 ? 180.5 : null
}
function hand(o: Layer, f: Frame, at: P, m: Move, fist: boolean) {
  if (fist) { const g: Frame = (x, y) => f(x, y + FA); o.b += blob(g, FIST); if (!o.small) for (const l of FINGERS) o.l += curve(g, l); return }
  const s = under(m, at), w = s == null ? 0 : smooth(at[1], s - 20, s - 11), pts: number[] = []
  if (!o.small) o.l += curve((x, y): P => mid(f(x, y + FA), [at[0] + y + 0.6, (s ?? 0) - 1.3], w), KNUCKLES)
  for (let i = 0; i < OPEN.length; i += 2) { const a = f(OPEN[i]!, OPEN[i + 1]! + FA), b: P = [at[0] + FLAT[i + 1]!, (s ?? 0) - FLAT[i]!]; pts.push(...mid(a, b, w)) }
  o.b += blob((x, y) => [x, y], pts) + circle(mid(f(0, FA - 2), [at[0], (s ?? 0) - 3.6], w / 2), 2.9)
}
/** Toes stay on the front of the shank, from pointed to pulled up. */
function toes(k: P, a: P, deg: number, face: number) {
  const s = Math.atan2(a[1] - k[1], a[0] - k[0]) / R; let d = ((s - deg) * face % 360 + 540) % 360 - 180
  d = clamp(Math.abs(d), 14, 128); return s - d * face
}
function foot(o: Layer, a: P, deg: number, face: number) {
  // On tiptoe the toes stay flat on the ground.
  if (face < 0) deg = 180 - deg
  // The ball of the foot rests on the ground instead of going through it.
  if (deg > 0 && deg < 100 && a[1] > 160 && a[1] < 179) deg = Math.min(deg, Math.max(0, Math.asin(clamp((182 - a[1]) / 10.25)) / R - 28.6))
  const c = Math.cos(deg * R), s = Math.sin(deg * R), down = (deg % 360 + 540) % 360 - 180, bend = down < 100 ? Math.max(smooth(a[1], 150, 164), smooth(down, 55, 75)) * clamp(down, 0, 68) * R : 0, cb = Math.cos(bend), sb = Math.sin(bend)
  const f: Frame = (x, y) => { if (x > 9) { const u = x - 9, v = y - 4.9; x = 9 + u * cb + v * sb; y = 4.9 - u * sb + v * cb } return [a[0] + (c * x - s * y) * face, a[1] + s * x + c * y] }
  o.t += blob(f, FOOT); if (!o.small) o.l += curve(f, SOLE)
}

export function draw(m: Move, p: Pose, primary: readonly Muscle[], secondary: readonly Muscle[], small = false): Seg[] {
  precision(small)
  const lit: Lit = x => primary.includes(x) ? 'h' : secondary.includes(x) ? 'w' : '', l = m.v === 'front' ? drawFront(m, p, lit, small, fromBehind(m, primary)) : drawSide(m, p, lit, small)
  if (!small) return l
  // A thumbnail leaves the fine lines out and joins what looks the same.
  const out: Seg[] = []; for (const s of l) { const a = out.at(-1); if (s.c === 'gl' || s.c === 'gd') continue; if (a && a.c === s.c && a.w === s.w) a.d += s.d; else out.push(s) } return out
}

function drawSide(m: Move, p: Pose, lit: Lit, small: boolean): Seg[] {
  const back: Seg[] = [], held: Seg[] = [], over: Seg[] = [], fist = grips(m), face = prone(m) ? -1 : 1
  const ux = Math.sin(p.t * R), uy = -Math.cos(p.t * R), hip = p.h, sh = add(hip, ux * T, uy * T)
  const arm1 = p.el ? [p.el, p.a] as [P, P] : solve(sh, p.a, UA, FA, p.e ?? 1), arm2 = p.el2 ? [p.el2, p.b ?? p.a] as [P, P] : solve(sh, p.b ?? p.a, UA, FA, p.e2 ?? p.e ?? 1)
  // A bar on the back is held there: hands beside it, elbows down and a little behind.
  if (m.p?.some(q => q.k === 'bar' && q.at === 'back')) for (const [i, l] of [arm1, arm2].entries()) { l[1] = add(sh, uy * 6 + ux * 4 + i * 2, -ux * 6 + uy * 4); l[0] = add(sh, -ux * 23 + uy * (11 + i * 3), -uy * 23 - ux * (11 + i * 3)) }
  for (const l of [arm1, arm2]) l[0] = dry(l[0], 176, l[1], m)
  const chest = add(hip, ux, uy), leg1 = leg(hip, chest, p.f, p.n ?? -1, face, m), leg2 = leg(hip, chest, p.g ?? p.f, p.n2 ?? p.n ?? -1, face, m)
  gear(m.p ?? [], back, held, over, { hand: arm1[1], hand2: arm2[1], sh, hip, kn: leg1[0], an: leg1[1], an2: leg2[1], el: arm1[0], el2: arm2[0], ux, uy })
  const arm = (o: Layer, [el, h]: [P, P]) => {
    const f = fold(sh, el, h) * face, flip = f < -14 ? -face : face, c = Math.abs(f) / 150, a = bone(sh, el, UA, flip, 0.24 * c, 0.1 * (1 - c)), l = bone(el, h, FA, flip)
    // The shoulder cap stays half with the trunk when the arm goes up.
    let turn = Math.atan2(-(el[0] - sh[0]) * uy + (el[1] - sh[1]) * ux, -(el[0] - sh[0]) * ux - (el[1] - sh[1]) * uy) / R; if (turn < -130) turn += 360
    const cap = axes(sh, p.t - turn * 0.5), d: Frame = (x, y) => { const q = a(x, y), w = smooth(y, 8, -3); return w ? mid(q, cap(x * flip, -y), w) : q }
    o.part(d, ARM); o.part(l, FOREARM); o.muscles(d, DELT); return l
  }
  const limbs = (o: Layer, [kn, an]: [P, P], fa: number) => {
    const c = Math.abs(fold(hip, kn, an)) / 150, flip = face
    o.part(bone(hip, kn, TH, flip, 0.08 * c, 0.1 * c), THIGH); o.part(bone(kn, an, SH, flip, 0, 0.12 * c), SHANK)
    if (!small) { const k = axes(kn, Math.atan2(an[0] - hip[0], hip[1] - an[1]) / R + 180); o.q += blob((x, y) => k(x * face, y), KNEE) }
    foot(o, an, toes(kn, an, fa, face), face)
  }
  const farArm = new Layer(lit, small, ' far'), farLeg = small ? farArm : new Layer(lit, small, ' far'), body = new Layer(lit, small), near = new Layer(lit, small), limb = new Layer(lit, small), grip = new Layer(lit, small)
  hand(farArm, arm(farArm, arm2), arm2[1], m, fist); limbs(farLeg, leg2, p.fa2 ?? 0)
  // The trunk: a spine that gives a little, a chest that follows the arm, a seat that follows the thigh, a neck that follows the head.
  const thigh = fold(chest, hip, leg1[0]) * face, bow = p.t < 20 ? 3.2 * smooth(thigh, 60, 130) : -1.2 * smooth(-thigh, 5, 40), skull = axes(sh, p.t + (p.hd ?? 0)), head: Frame = (x, y) => skull(x * face, y)
  const dir = (a: P, b: P, l: number): P => [(b[0] - a[0]) / l + ux, (b[1] - a[1]) / l + uy], ad = dir(sh, arm1[0], UA), td = dir(hip, leg1[0], TH)
  const trunk: Frame = (x, y) => {
    const v = clamp(y / T), s = (x - bow * 4 * v * (1 - v)) * face, q: P = [hip[0] + ux * y - uy * s, hip[1] + uy * y + ux * s]
    const w = 3.2 * smooth(y, 30, 44) * (1 - smooth(y, 47, 54)) * smooth(Math.abs(x), 2, 9), g = 4.6 * smooth(4 - y, 0, 14)
    const r: P = [q[0] + ad[0] * w + td[0] * g, q[1] + ad[1] * w + td[1] * g], k = smooth(y, 53, 62)
    return k ? mid(r, head(x, y - T), k) : r
  }
  body.part(trunk, TRUNK, false); body.b += blob(head, HEAD)
  limbs(near, leg1, p.fa ?? 0); near.t += blob(trunk, TRUNK.w!); near.shade(trunk, TRUNK.w!, TRUNK.s); near.muscles(trunk, HIP, false)
  // What the trunk works most shows faintly through the arm that hides it.
  const fore = arm(limb, arm1); hand(fist ? grip : limb, fore, arm1[1], m, fist)
  return [...back, ...farArm.out(), ...(small ? [] : farLeg.out()), ...body.out(), ...hair(head, HAIR, small ? [] : EAR), ...near.out(), ...limb.out(), ...(body.h ? [{ d: body.h, c: 'thru' }] : []), ...held, ...grip.out(), ...over]
}
const hair = (f: Frame, a: number[], ear: number[]): Seg[] => [{ d: blob(f, a), c: 'k' }, ...(ear.length ? [{ d: blob(f, ear), c: 'b' }] : [])]

/** An elbow does not bend towards the head: it comes towards us, then points outside. */
function outside(s: P, [e, h]: [P, P], side: number): [P, P] {
  const c = mid(s, h, 0.5), x = e[0] - c[0], y = e[1] - c[1], w = 1 - 2 * smooth(-x * side / (Math.hypot(x, y) || 1), 0.1, 0.75); return [[c[0] + x * w, c[1] + y * w], h]
}
/** Half an outline and its mirror. */
const both = (a: number[]) => { let r = WHOLE.get(a); if (!r) { r = [...a]; for (let i = a.length - 2; i >= 0; i -= 2) r.push(-a[i]!, a[i + 1]!); WHOLE.set(a, r) } return r }, WHOLE = new Map<number[], number[]>()

/** Seen from the front, a leg that is nearly straight is straight: the pixel or two left over would bow it. */
const straight = (h: P, foot: P, l: [P, P]): [P, P] => { const d = Math.hypot(foot[0] - h[0], foot[1] - h[1]) / (TH + SH), k = smooth(d, 0.93, 0.975); return k ? [mid(l[0], mid(h, l[1], TH / (TH + SH)), k), l[1]] : l }
export function drawFront(m: Move, p: Pose, lit: Lit, small: boolean, behind: boolean): Seg[] {
  const back: Seg[] = [], held: Seg[] = [], over: Seg[] = [], lift = p.hd ?? 0, B = behind ? BACK : FRONT, fist = grips(m)
  const ux = Math.sin(p.t * R), uy = -Math.cos(p.t * R), top = add(p.h, ux * T, uy * T)
  const S = [add(top, -uy * 17, ux * 17 + 3 - lift * 5), add(top, uy * 17, -ux * 17 + 3 - lift * 5)] as [P, P], H = [add(p.h, 9, 0), add(p.h, -9, 0)] as [P, P]
  const mirror = (q: P): P => [200 - q[0], q[1]], hands = [p.a, m.k.some(k => k.b) ? p.b! : mirror(p.a)] as [P, P], feet = [p.f, m.k.some(k => k.g) ? p.g! : mirror(p.f)] as [P, P]
  const A = hands.map((h, i): [P, P] => i && p.b && p.el2 ? [p.el2, h] : p.el && !(i && p.b) ? [i ? mirror(p.el) : p.el, h] : outside(S[i]!, solve(S[i]!, h, UA, FA, (p.e ?? -1) * (i ? -1 : 1)), i ? -1 : 1)), L = feet.map((q, i): [P, P] => p.kl === 2 || p.kl === 1 && i ? [[H[i]![0] + (i ? -2 : 2), H[i]![1] + 42], [H[i]![0] + (i ? -2 : 2), H[i]![1] + 46]] : p.kl ? [add(H[i]!, 5, 12), q] : straight(H[i]!, q, solve(H[i]!, q, TH, SH, i ? 1 : -1)))
  gear(m.p ?? [], back, held, over, { hand: A[0]![1], hand2: A[1]![1], sh: top, hip: p.h, kn: L[0]![0], an: L[0]![1], an2: L[1]![1], el: A[0]![0], el2: A[1]![0], kn2: L[1]![0], ux, uy, front: true, apart: m.k.some(k => !!k.b) })
  const legs = new Layer(lit, small), body = new Layer(lit, small), arms = new Layer(lit, small), grip = new Layer(lit, small)
  L.forEach(([k, a], i) => {
    const s = i ? -1 : 1, h = H[i]!, th = bone(h, k, TH, s), sk = bone(k, a, SH, s), short = Math.hypot(a[0] - k[0], a[1] - k[1]) < 14
    if (!short) { legs.part(sk, B.shank); const w = m.top ? 0 : smooth(a[1], 150, 166), d = Math.hypot(a[0] - k[0], a[1] - k[1]), q = mid([(a[0] - k[0]) / d, (a[1] - k[1]) / d], [0, 1], w), f: Frame = (x, y) => [a[0] + q[0] * y + q[1] * x * s, a[1] + q[1] * y - q[0] * x * s]; legs.t += blob(f, behind ? HEEL : SHOE) } else { legs.b += blob(sk, KNEECAP); legs.hide(B.shank.m) }
    legs.part(th, B.thigh); if (!small && !behind) legs.q += blob((x, y) => th(x, y + TH), KNEECAP)
  })
  const D = A.map(([e], i): P => { const s = S[i]!; return [(e[0] - s[0]) / UA + ux, (e[1] - s[1]) / UA + uy] }), head = axes(top, p.t)
  const trunk = (s: 1 | -1): Frame => { const d = D[s > 0 ? 0 : 1]!; return (x, y) => { const w = smooth(x, 9, 18) * smooth(y, 28, 42), g = lift * 5 * smooth(x, 5, 16) * smooth(y, 36, 50); return [p.h[0] + ux * y - uy * x * s + d[0] * 4 * w, p.h[1] + uy * y + ux * x * s + d[1] * 4 * w - g + 2 * smooth(x, 10, 17) * smooth(y, 40, 50) * (1 + uy)] } }
  const right = trunk(1), left = trunk(-1), whole: Frame = (x, y) => x < 0 ? left(-x, y) : right(x, y), face = head
  body.b += blob(whole, both(B.trunk.o)); legs.t += blob(whole, both(B.trunk.w!))
  for (const f of [right, left]) { body.muscles(f, B.trunk.m); body.shade(f, B.trunk.o, B.trunk.s); legs.shade(f, B.trunk.w!, B.trunk.s); legs.muscles(f, B.hip, false); if (!small) for (const a of B.trunk.l!) body.l += curve(f, a) }
  body.b += blob(face, both(FACE)) + (small ? '' : blob(face, EARS) + blob((x, y) => face(-x, y), EARS))
  A.forEach(([e, h], i) => {
    const s = i ? -1 : 1, c = Math.abs(fold(S[i]!, e, h)) / 150, a = bone(S[i]!, e, UA, s, 0.1 * c, 0.1 * c), f = bone(e, h, FA, s)
    let turn = Math.atan2(-(e[0] - S[i]![0]) * uy + (e[1] - S[i]![1]) * ux, -(e[0] - S[i]![0]) * ux - (e[1] - S[i]![1]) * uy) / R; if (turn * s < -130) turn += 360 * s
    const cap = axes(S[i]!, p.t - turn * 0.5), d: Frame = (x, y) => { const q = a(x, y), w = smooth(y, 8, -3); return w ? mid(q, cap(x * s, -y), w) : q }
    arms.part(d, B.arm); arms.part(f, B.fore); hand(fist ? grip : arms, f, h, m, fist)
  })
  const heads = hair(face, both(behind ? NAPE : FRINGE), []), inside = behind && !!m.k.some(k => Math.abs(k.a[0] - 100) < 16 && k.a[1] > k.h[1] - T && k.a[1] < k.h[1] + 6)
  if (behind) return [...back, ...held, ...over, ...(inside ? [...arms.out(), ...grip.out()] : []), ...legs.out('bq'), ...body.out(), ...legs.out('twhsxl'), ...heads, ...(inside ? [] : [...arms.out(), ...grip.out()])]
  return [...back, ...legs.out('bq'), ...body.out(), ...legs.out('twhsxl'), ...heads, ...arms.out(), ...held, ...grip.out(), ...over]
}
