// The drawn character: what it is made of never changes on the way, every number is one, and every muscle shows.
import { expect, test } from 'vitest'
import { EXERCISES } from '../shared/src/exercises.ts'
import { MUSCLES, type Muscle } from '../shared/src/schema.ts'
import { bodyMap, muscleAt } from '../web/src/anim/map.ts'
import { ALL_MOVES, moveOf } from '../web/src/anim/resolve.ts'
import { draw, fromBehind, poseAt } from '../web/src/anim/rig.ts'
import type { Move } from '../web/src/anim/types.ts'

const REAL = MUSCLES.filter(m => m !== 'cardio'), last = (m: Move) => m.loop ? m.k.length : m.k.length - 1
const phases = (m: Move, n: number) => Array.from({ length: n * last(m) + 1 }, (_, i) => Math.min(i / n, last(m) - (m.loop ? 0.0001 : 0)))
const numbers = (d: string) => d.replace(/a[^aZM]*/g, '').match(/-?[\d.]+/g)?.map(Number) ?? []

test('every move keeps the same pieces from one end to the other, with finite numbers', () => {
  const lit: [Muscle[], Muscle[]][] = [[['quads', 'chest'], ['abs', 'glutes', 'forearms']], [['lats'], ['biceps', 'calves']]]
  for (const [name, m] of Object.entries(ALL_MOVES)) for (const [a, b] of lit) for (const small of [false, true]) {
    let want = ''
    for (const t of phases(m, small ? 1 : 3)) {
      const l = draw(m, poseAt(m, t), a, b, small), is = l.map(s => `${s.c}${s.w ?? ''}`).join()
      want ||= is; if (is !== want) expect(is, `${name} at ${t}`).toBe(want)
      for (const s of l) if (!/^M[-\d. MLQZahvq]+$/.test(s.d)) expect(s.d, `${name} at ${t}: ${s.c}`).toBe('a path')
    }
  }
}, 60000)
test('the variants of the catalogue too', () => {
  for (const e of EXERCISES) { const m = moveOf(e.anim)!, l = phases(m, 2).map(t => draw(m, poseAt(m, t), e.primary, e.secondary)); for (const x of l) if (x.length !== l[0]!.length || x.some(s => /NaN|undefined|Infinity/.test(s.d))) expect.fail(`${e.id}: ${e.anim}`) }
}, 60000)
test('no limb jumps from one frame to the next', () => {
  // Fast moves go far in a tenth of a step; twenty times slower, the same place must be reached little by little.
  const middle = (d: string) => { const n = numbers(d); let x = 0, y = 0; n.forEach((v, i) => i % 2 ? y += v : x += v); return [x / (n.length / 2), y / (n.length / 2)] as const }, jumps: string[] = []
  for (const [name, m] of Object.entries(ALL_MOVES)) {
    const at = (t: number) => draw(m, poseAt(m, t), [], [], true).filter(s => /^[bt]/.test(s.c)).map(s => middle(s.d)), gap = (a: ReturnType<typeof at>, b: ReturnType<typeof at>) => Math.max(...a.map((q, i) => Math.hypot(q[0] - b[i]![0], q[1] - b[i]![1])))
    let was: ReturnType<typeof at> | null = null, t0 = 0
    for (const t of phases(m, 10)) { const now = at(t); if (was && gap(was, now) > 20) { let a = was; for (let i = 1; i <= 20; i++) { const b = at(t0 + (t - t0) * i / 20); if (gap(a, b) > 17) { jumps.push(`${name} at ${t}`); break } a = b } } was = now; t0 = t }
  }
  expect(jumps).toEqual([])
}, 60000)
test('every muscle shows from the side and facing us, worked first or helping', () => {
  for (const id of ['curl', 'lateralRaise']) { const m = moveOf(id)!, rest = draw(m, poseAt(m, 0), [], []); for (const x of REAL) { expect(draw(m, poseAt(m, 0), [x], []).some(s => s.c === 'h'), `${id} ${x} first`).toBe(true); expect(draw(m, poseAt(m, 0), ['cardio'], [x]).some(s => s.c === 'w'), `${id} ${x} helping`).toBe(true) } expect(rest.some(s => /^[hwx]/.test(s.c))).toBe(false) }
})
test('muscles of the back are seen from behind, on moves filmed from the front only', () => {
  const front = moveOf('lateralRaise')!, side = moveOf('barbellRow')!
  expect(fromBehind(front, ['lats', 'upperBack'])).toBe(true); expect(fromBehind(front, ['lats', 'biceps'])).toBe(false); expect(fromBehind(front, [])).toBe(false); expect(fromBehind(side, ['lats'])).toBe(false)
})
test('a knee never folds forwards for long, and a face down figure looks down', () => {
  // Leg curl with the head on the left: the thigh lies flat and the shank goes up, behind it.
  const m = moveOf('legCurl')!, l = draw(m, poseAt(m, 1), ['hamstrings'], []), ham = numbers(l.find(s => s.c === 'h')!.d).filter((_, i) => i % 2), front = numbers(draw(m, poseAt(m, 1), ['quads'], []).find(s => s.c === 'h')!.d).filter((_, i) => i % 2), mean = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length
  expect(mean(ham)).toBeLessThan(mean(front))
})
test('the map has every muscle, on the right side, inside its box, and gives the nearest one to a finger', () => {
  const { zones, base } = bodyMap(), of = (back: boolean) => new Set(zones.filter(z => z.back === back).map(z => z.m)); expect(base.length).toBeGreaterThan(8)
  for (const m of REAL) expect(zones.some(z => z.m === m), m).toBe(true)
  for (const m of ['chest', 'abs', 'quads', 'biceps', 'frontDelts', 'obliques', 'hipFlexors', 'adductors'] as const) expect(of(false).has(m), m).toBe(true)
  for (const m of ['lats', 'upperBack', 'lowerBack', 'glutes', 'hamstrings', 'triceps', 'rearDelts', 'traps', 'calves', 'abductors'] as const) expect(of(true).has(m), m).toBe(true)
  for (const m of ['glutes', 'hamstrings', 'upperBack', 'lowerBack'] as const) expect(of(false).has(m), m).toBe(false)
  for (const z of zones) for (const [x, y] of z.at) { expect(z.back ? x > 100 : x < 100, z.m).toBe(true); expect(y).toBeGreaterThan(4); expect(y).toBeLessThan(188) }
  expect(muscleAt(57, 53)).toBe('chest'); expect(muscleAt(100, 10)).toBeNull()
})

test('the picture holds the whole body, in every pose of every move', async () => {
  const { around } = await import('../web/src/anim/frame.ts')
  for (const [k, m] of Object.entries(ALL_MOVES)) { const [x, y, w, h] = around(m).split(' ').map(Number) as [number, number, number, number]
    expect([x, y, w, h].every(Number.isFinite), k).toBe(true); expect(w >= 100 && w <= 330 && h >= 60 && h <= 330, `${k} ${w} ${h}`).toBe(true)
    for (const p of m.k) for (const q of [p.h, p.f]) expect(q[0] > x && q[0] < x + w && q[1] > y - 1 && q[1] < y + h + 1, `${k} ${q}`).toBe(true) }
})
