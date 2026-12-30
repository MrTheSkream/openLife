import type { Muscle } from '@openlife/shared/schema.ts'
import type { Move, P, Pose, Prop } from './types.ts'

const T = 52, UA = 29, FA = 27, TH = 43, SH = 43, R = Math.PI / 180
export type Seg = { d: string, w: number, c: 'body' | 'far' | 'hot' | 'warm' | 'prop' | 'propFill', fill?: boolean }
const f1 = (n: number) => Math.round(n * 10) / 10
const add = (p: P, x: number, y: number): P => [p[0] + x, p[1] + y]
const mid = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const line = (...p: P[]) => 'M' + p.map(q => `${f1(q[0])} ${f1(q[1])}`).join('L')
const circle = (c: P, r: number) => `M${f1(c[0] - r)} ${f1(c[1])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`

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
/** `phase` counts poses: 1.5 is halfway between the second and the third. */
export function poseAt(m: Move, phase: number): Pose {
  const i = Math.floor(phase) % m.k.length, a = m.k[i]!, b = m.k[(i + 1) % m.k.length]!, t = ease(phase % 1)
  const pt = (x: P | undefined, y: P | undefined, dx: P, dy: P) => x || y ? mid(x ?? dx, y ?? dy, t) : undefined
  const late = t < 0.5 ? a : b
  return {
    h: mid(a.h, b.h, t), t: num(a.t, b.t, t), a: mid(a.a, b.a, t), b: pt(a.b, b.b, a.a, b.a)!, f: mid(a.f, b.f, t), g: pt(a.g, b.g, a.f, b.f)!,
    hd: num(a.hd ?? 0, b.hd ?? 0, t), fa: num(a.fa ?? 0, b.fa ?? 0, t), fa2: num(a.fa2 ?? a.fa ?? 0, b.fa2 ?? b.fa ?? 0, t),
    ...(a.el || b.el ? { el: mid(a.el ?? elbow(m, a, false), b.el ?? elbow(m, b, false), t) } : {}), ...(a.el2 || b.el2 ? { el2: mid(a.el2 ?? elbow(m, a, true), b.el2 ?? elbow(m, b, true), t) } : {}),
    ...(late.kl ? { kl: late.kl } : {}), ...(late.e ? { e: late.e } : {}), ...(late.e2 ? { e2: late.e2 } : {}), ...(late.n ? { n: late.n } : {}), ...(late.n2 ? { n2: late.n2 } : {}),
  }
}

type Heat = (m: Muscle[]) => 'hot' | 'warm' | null
export function draw(m: Move, p: Pose, primary: readonly Muscle[], secondary: readonly Muscle[]): Seg[] {
  const heat: Heat = l => l.some(x => primary.includes(x)) ? 'hot' : l.some(x => secondary.includes(x)) ? 'warm' : null
  return m.v === 'front' ? drawFront(m, p, heat) : drawSide(m, p, heat)
}
/** A muscle belly laid along a bone, on one side of it. */
function belly(out: Seg[], c: ReturnType<Heat>, a: P, b: P, from: number, to: number, off: number, w: number) {
  if (!c) return
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * off, ny = dx / l * off
  out.push({ d: line(add(mid(a, b, from), nx, ny), add(mid(a, b, to), nx, ny)), w, c })
}
function foot(at: P, deg: number, dir = 1): string { const r = deg * R; return line(at, [at[0] + dir * 13 * Math.cos(r), at[1] + 13 * Math.sin(r)]) }

function drawSide(m: Move, p: Pose, heat: Heat): Seg[] {
  const back: Seg[] = [], body: Seg[] = [], hot: Seg[] = [], frontS: Seg[] = []
  const ux = Math.sin(p.t * R), uy = -Math.cos(p.t * R), hip = p.h, sh = add(hip, ux * T, uy * T)
  const ha = (p.t + (p.hd ?? 0)) * R, neck = add(sh, Math.sin(ha) * 9, -Math.cos(ha) * 9), head = add(sh, Math.sin(ha) * 20, -Math.cos(ha) * 20)
  const [el, hand] = p.el ? [p.el, p.a] : solve(sh, p.a, UA, FA, p.e ?? 1), [el2, hand2] = p.el2 ? [p.el2, p.b ?? p.a] : solve(sh, p.b ?? p.a, UA, FA, p.e2 ?? p.e ?? 1)
  const [kn, an] = solve(hip, p.f, TH, SH, p.n ?? -1), [kn2, an2] = solve(hip, p.g ?? p.f, TH, SH, p.n2 ?? p.n ?? -1)
  props(m.p ?? [], back, frontS, { hand, hand2, sh, hip, kn, an, an2, el, el2, ux, uy })
  back.push({ d: line(sh, el2, hand2), w: 8, c: 'far' }, { d: line(hip, kn2), w: 12, c: 'far' }, { d: line(kn2, an2), w: 9, c: 'far' }, { d: foot(an2, p.fa2 ?? 0), w: 6, c: 'far' })
  body.push({ d: line(sh, neck), w: 8, c: 'body' }, { d: circle(head, 10.5), w: 0, c: 'body', fill: true }, { d: line(mid(sh, hip, 0.12), mid(sh, hip, 0.9)), w: 21, c: 'body' },
    { d: line(hip, kn), w: 14, c: 'body' }, { d: line(kn, an), w: 10, c: 'body' }, { d: foot(an, p.fa ?? 0), w: 7, c: 'body' })
  // Going from the shoulder to the hip, the chest side is on the left hand: negative offset is the front.
  belly(hot, heat(['chest']), sh, hip, 0.2, 0.36, -5.5, 8); belly(hot, heat(['abs', 'obliques', 'hipFlexors']), sh, hip, 0.52, 0.84, -5.5, 7)
  belly(hot, heat(['upperBack', 'rearDelts', 'traps']), sh, hip, 0.12, 0.3, 6, 7.5); belly(hot, heat(['lats']), sh, hip, 0.32, 0.58, 6, 7.5); belly(hot, heat(['lowerBack']), sh, hip, 0.66, 0.86, 6, 7)
  belly(hot, heat(['quads', 'adductors']), hip, kn, 0.26, 0.82, -3.2, 6.5); belly(hot, heat(['hamstrings']), hip, kn, 0.3, 0.85, 3.2, 6.5); belly(hot, heat(['calves']), kn, an, 0.18, 0.5, 2.2, 6)
  const nk = heat(['neck']); if (nk) hot.push({ d: line(sh, add(sh, Math.sin(ha) * 12, -Math.cos(ha) * 12)), w: 7, c: nk })
  const gl = heat(['glutes', 'abductors']); if (gl) hot.push({ d: circle(add(hip, uy * 4 - ux * 1, -ux * 4 - uy * 1), 6), w: 0, c: gl, fill: true })
  const arm: Seg[] = [{ d: line(sh, el), w: 10, c: 'body' }, { d: line(el, hand), w: 8, c: 'body' }]
  belly(arm, heat(['biceps']), sh, el, 0.35, 0.8, -2, 5.5); belly(arm, heat(['triceps']), sh, el, 0.35, 0.85, 2, 5.5); belly(arm, heat(['forearms']), el, hand, 0.15, 0.6, 0, 5)
  const de = heat(['frontDelts', 'sideDelts', 'rearDelts']); if (de) arm.push({ d: circle(sh, 6), w: 0, c: de, fill: true })
  return [...back, ...body, ...hot, ...arm, ...frontS]
}

function drawFront(m: Move, p: Pose, heat: Heat): Seg[] {
  const back: Seg[] = [], out: Seg[] = [], over: Seg[] = [], lift = p.hd ?? 0
  const ux = Math.sin(p.t * R), uy = -Math.cos(p.t * R), top = add(p.h, ux * T, uy * T), head = add(top, ux * 20, uy * 20)
  const S = [add(top, -uy * 17, ux * 17 + 3 - lift * 5), add(top, uy * 17, -ux * 17 + 3 - lift * 5)] as [P, P], H = [add(p.h, 9, 0), add(p.h, -9, 0)] as [P, P]
  const mirror = (q: P): P => [200 - q[0], q[1]], hands = [p.a, m.k.some(k => k.b) ? p.b! : mirror(p.a)] as [P, P], feet = [p.f, m.k.some(k => k.g) ? p.g! : mirror(p.f)] as [P, P]
  const A = hands.map((h, i): [P, P] => i && p.b && p.el2 ? [p.el2, h] : p.el && !(i && p.b) ? [i ? mirror(p.el) : p.el, h] : solve(S[i]!, h, UA, FA, (p.e ?? -1) * (i ? -1 : 1))), L = feet.map((q, i): [P, P] => p.kl === 2 || p.kl === 1 && i ? [[H[i]![0] + (i ? -2 : 2), H[i]![1] + 42], [H[i]![0] + (i ? -2 : 2), H[i]![1] + 46]] : p.kl ? [add(H[i]!, 5, 12), q] : solve(H[i]!, q, TH, SH, i ? 1 : -1))
  props(m.p ?? [], back, over, { hand: A[0]![1], hand2: A[1]![1], sh: top, hip: p.h, kn: L[0]![0], an: L[0]![1], an2: L[1]![1], el: A[0]![0], el2: A[1]![0], kn2: L[1]![0], ux, uy, front: true, apart: m.k.some(k => !!k.b) })
  out.push({ d: line(top, head), w: 8, c: 'body' }, { d: circle(head, 10.5), w: 0, c: 'body', fill: true })
  L.forEach(([k, a], i) => {
    out.push({ d: line(H[i]!, k), w: 14, c: 'body' }, { d: line(k, a), w: 10, c: 'body' }, { d: line(a, add(a, i ? -7 : 7, 3)), w: 7, c: 'body' })
    belly(out, heat(['quads', 'hamstrings']), H[i]!, k, 0.25, 0.8, 0, 7); belly(out, heat(['adductors']), H[i]!, k, 0.1, 0.55, i ? -4 : 4, 5); belly(out, heat(['abductors']), H[i]!, k, 0, 0.35, i ? 5 : -5, 5); belly(out, heat(['calves']), k, a, 0.2, 0.5, 0, 6)
  })
  const w1 = add(p.h, 11, 0), w2 = add(p.h, -11, 0)
  out.push({ d: line(S[0], w1, w2, S[1]) + 'Z', w: 9, c: 'body' }, { d: line(S[0], w1, w2, S[1]) + 'Z', w: 0, c: 'body', fill: true })
  const on = (s: number, along: number): P => add(top, ux * -T * along - uy * s, uy * -T * along + ux * s)
  const blob = (l: Muscle[], pts: [number, number][], w: number) => { const c = heat(l); if (c) for (const [x, y] of pts) out.push({ d: line(on(x - 2, y), on(x + 2, y)), w, c }) }
  const nk = heat(['neck']); if (nk) out.push({ d: line(mid(top, head, 0.1), mid(top, head, 0.5)), w: 7, c: nk })
  blob(['traps'], [[-8, 0.02], [8, 0.02]], 7); blob(['chest', 'upperBack'], [[-8, 0.26], [8, 0.26]], 11); blob(['lats'], [[-14, 0.45], [14, 0.45]], 7); blob(['abs', 'lowerBack'], [[0, 0.56], [0, 0.72], [0, 0.86]], 7); blob(['obliques'], [[-11, 0.7], [11, 0.7]], 6)
  A.forEach(([e, h], i) => {
    over.unshift({ d: line(S[i]!, e), w: 10, c: 'body' }, { d: line(e, h), w: 8, c: 'body' })
    const l: Seg[] = []
    belly(l, heat(['biceps', 'triceps']), S[i]!, e, 0.4, 0.85, 0, 6); belly(l, heat(['forearms']), e, h, 0.15, 0.6, 0, 5)
    const d = heat(['sideDelts', 'frontDelts', 'rearDelts']); if (d) l.push({ d: circle(S[i]!, 6), w: 0, c: d, fill: true })
    over.splice(2, 0, ...l)
  })
  return [...back, ...out, ...over]
}

type Joints = { hand: P, hand2: P, sh: P, hip: P, kn: P, an: P, an2: P, el: P, el2: P, kn2?: P, ux: number, uy: number, front?: boolean, apart?: boolean }
function props(list: Prop[], back: Seg[], over: Seg[], j: Joints) {
  const P1 = (l: Seg[], d: string, w = 4) => l.push({ d, w, c: 'prop' }), disc = (l: Seg[], c: P, r: number) => l.push({ d: circle(c, r), w: 0, c: 'propFill', fill: true })
  for (const p of list) switch (p.k) {
    case 'bar': {
      const at = p.at === 'elbow' ? add(j.el, 4, -4) : p.at === 'foot' ? j.an : p.at === 'knee' ? add(j.kn, 0, -13) : p.at === 'front' ? add(j.sh, -j.uy * 14 + j.ux * -2, j.ux * 14 + j.uy * -2) : p.at === 'back' ? add(j.sh, j.uy * 7 + j.ux * 3, -j.ux * 7 + j.uy * 3) : p.at === 'hips' ? add(j.hip, -j.uy * 14, j.ux * 14) : j.hand
      if (j.front) { P1(over, line(add(j.hand, 26, 0), add(j.hand2, -26, 0)), 4); if (!p.r) { P1(over, line(add(j.hand, 28, -11), add(j.hand, 28, 11)), 6); P1(over, line(add(j.hand2, -28, -11), add(j.hand2, -28, 11)), 6) } }
      else { disc(p.at === 'back' ? back : over, at, p.r ?? 13); if ((p.r ?? 13) > 8) over.push({ d: circle(at, 2.5), w: 0, c: 'prop', fill: true }) }
      break
    }
    case 'db': for (const h of p.at === 'mid' ? [mid(j.hand, j.hand2, 0.5)] : p.at === 'foot' ? [add(j.an, 4, -6)] : p.at === 'hips' ? [add(j.hip, -j.uy * 13, j.ux * 13)] : p.far ? [j.hand2] : (j.front || p.pair) && !p.one ? [j.hand, j.hand2] : [j.hand]) { P1(over, line(add(h, -8, 0), add(h, 8, 0)), 3.5); P1(over, line(add(h, -9, -4), add(h, -9, 4)), 6); P1(over, line(add(h, 9, -4), add(h, 9, 4)), 6) } break
    case 'kb': for (const h of p.at === 'mid' ? [mid(j.hand, j.hand2, 0.5)] : p.at === 'foot' ? [add(j.an, 8, 2)] : p.at === 'hips' ? [add(j.hip, -j.uy * 13, j.ux * 13 - 9)] : (j.front && p.both || p.pair) && !p.one ? [j.hand, j.hand2] : [j.hand]) disc(over, add(h, 0, p.up ? -10 : 9), 8); break
    case 'plate': for (const h of p.at === 'shoulder' ? [add(j.sh, 0, -8)] : p.at === 'hips' ? [add(j.hip, -j.uy * 15, j.ux * 15)] : p.at === 'chest' ? [add(mid(j.sh, j.hip, 0.25), -j.uy * 16, j.ux * 16)] : p.at === 'mid' ? [mid(j.hand, j.hand2, 0.5)] : j.front && p.both && !p.one ? [j.hand, j.hand2] : [j.hand]) disc(over, h, p.r ?? 9); break
    case 'ball': { const r = p.r ?? 18, c = p.at === 'foot' ? add(j.an, 0, r) : p.at === 'knee' ? add(j.kn, 0, 0) : p.at === 'back' ? add(mid(j.sh, j.hip, 0.7), -r - 9, 0) : p.at === 'mid' ? mid(j.hand, j.hand2, 0.5) : j.hand; back.push({ d: circle(c, r), w: 4, c: 'prop' }); break }
    case 'ring': { if (j.front) P1(over, line(add(j.kn2 ?? j.kn, 0, 0), j.kn), 4); else over.push({ d: circle(j.kn, 9), w: 4, c: 'prop' }); break }
    case 'lever': P1(back, line([p.x, p.y], j.hand), p.r ?? 5); break
    case 'pole': P1(over, line(add(j.hand, p.x, -10), [j.hand[0] - p.x * 1.4, p.y]), 3); break
    case 'club': case 'mace': case 'stick': if (p.at === 'back') { const o = (l: number): P => [j.hip[0] + j.ux * l + j.uy * 13, j.hip[1] + j.uy * l - j.ux * 13]; P1(over, line(o(-14), o(86)), 3.5); break } for (const [h, e] of (j.front || p.pair) && !p.one ? [[j.hand, j.el], [j.hand2, j.el2]] as const : [[j.hand, j.el]] as const) {
      const g = Math.atan2(h[1] - e[1], h[0] - e[0]) + (p.deg ?? 0) * R, n = p.r ?? (p.k === 'club' ? 34 : 48), x = Math.cos(g), y = Math.sin(g), end = add(h, x * n, y * n)
      P1(over, line(add(h, -x * 8, -y * 8), end), 4); if (p.k === 'club') P1(over, line(add(h, x * n * 0.55, y * n * 0.55), end), 9); if (p.k === 'mace') disc(over, end, 9)
    } break
    case 'bag': { const c = p.at === 'shoulder' ? add(j.sh, -4, -12) : p.at === 'mid' ? mid(j.hand, j.hand2, 0.5) : j.hand, w = p.w ?? 11; P1(over, line(add(c, -w, 0), add(c, w, 0)), 17); break }
    case 'dome': P1(back, p.up ? `M${p.x - 22} ${p.y - 12}h44a22 12 0 0 1 -44 0Z` : `M${p.x - 22} ${p.y}a22 14 0 0 1 44 0Z`, 4); break
    case 'tray': for (const c of p.on === 'both' ? [j.an, j.an2] : [p.on === 'hip' ? j.hip : p.on === 'knee' ? j.kn : p.on === 'far' ? j.an2 : p.on === 'hands' ? j.hand : j.an]) { const w = (p.w ?? 20) / 2, x = c[0] + (p.dx ?? 0), y = p.y ?? c[1] + 6; P1(over, line([x - w, y], [x + w, y]), 5) } break
    case 'skip': { const x = j.hip[0], w = j.front ? 62 : 30; P1(over, `M${f1(x - w)} 84a${w} 98 0 1 0 ${2 * w} 0a${w} 98 0 1 0 ${-2 * w} 0`, 2.5); break }
    case 'wheel': disc(over, j.hand, 10); break
    case 'bench': { const r = (p.a ?? 0) * R, x = Math.cos(r) * p.w / 2, y = Math.sin(r) * p.w / 2; P1(back, line([p.x - x, p.y - y], [p.x + x, p.y + y]), 8); if (!p.a) { P1(back, line([p.x - p.w * 0.32, p.y], [p.x - p.w * 0.32, 180])); P1(back, line([p.x + p.w * 0.32, p.y], [p.x + p.w * 0.32, 180])) } break }
    case 'box': back.push({ d: `M${p.x} ${p.y}h${p.w}v${p.h}h${-p.w}Z`, w: 0, c: 'propFill', fill: true }); break
    case 'rail': disc(over, [p.x, p.y], 5); P1(back, line([p.x - 34, p.y], [p.x + 34, p.y]), 3); break
    case 'cable': case 'band': if (j.front && p.k === 'band' && p.x === 100) P1(over, line(j.hand2, j.hand), 3); else { P1(back, line([p.x, p.y], p.to === 'foot' ? j.an : p.to === 'far' ? j.an2 : p.to === 'hand2' ? j.hand2 : p.to === 'shoulder' ? j.sh : p.to === 'hips' ? j.hip : p.to === 'knee' ? j.kn : j.hand), p.k === 'band' ? 3 : 2); if (p.k === 'cable') disc(back, [p.x, p.y], 4); if (j.front && !p.one && !p.to && (p.both || p.x > 150 && !j.apart)) { P1(back, line([200 - p.x, p.y], j.hand2), 2) } } break
    case 'pad': { if (p.on === 'foot') { P1(over, line(add(j.an, -8, -26), add(j.an, 16, 18)), 6); break } const at = p.on === 'shin' ? add(mid(j.kn, j.an, 0.85), 5, -5) : p.on === 'calf' ? add(mid(j.kn, j.an, 0.85), -6, 5) : p.on === 'thigh' ? add(mid(j.hip, j.kn, 0.85), 0, -11) : p.on === 'shoulder' ? add(j.sh, -2, -13) : add(mid(j.sh, j.hip, 0.3), -14, 2); disc(p.on === 'back' ? back : over, at, p.r ?? 6); break }
    case 'wall': P1(back, line([p.x, 20], [p.x, 180]), 5); break
    case 'line': P1(back, line(...p.pts), 4); break
    case 'wheelBig': back.push({ d: circle([p.x, p.y], p.r), w: 4, c: 'prop' }); break
  }
}
