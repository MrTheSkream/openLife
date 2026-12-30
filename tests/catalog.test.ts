import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { TYPES, doable, EXERCISES, exerciseById, findExercises, matches, typeOf, type CatalogExercise } from '@openlife/shared/exercises.ts'
import { COMMON } from '@openlife/shared/catalog/common.ts'
import { howTo, families, noteIds } from '@openlife/shared/howto/index.ts'
import { LADDERS, ladderIds, ladderState } from '@openlife/shared/ladders.ts'
import { EQUIPMENT, exercise, exercisePref, gym, type Workout } from '@openlife/shared/schema.ts'
import { ALL_MOVES, moveOf } from '../web/src/anim/resolve.ts'
import { draw, poseAt } from '../web/src/anim/rig.ts'

const first = JSON.parse(readFileSync(new URL('./fixtures/first-exercises.json', import.meta.url), 'utf8')) as Record<string, [string, boolean, string, string]>
test('no id that people already use has gone or is counted differently', () => {
  for (const [id, [measure, perSide, name, en]] of Object.entries(first)) { const e = exerciseById.get(id); expect(e, id).toBeTruthy(); expect([e!.measure, !!e!.perSide, e!.name, e!.en], id).toEqual([measure, perSide, name, en]) }
  for (const id of COMMON) expect(exerciseById.has(id), id).toBe(true)
})
test('over a thousand exercises, none twice under two names', () => {
  expect(EXERCISES.length).toBeGreaterThan(1000)
  const flat = (s: string) => s.toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim()
  for (const k of ['name', 'en'] as const) { const seen = new Map<string, string>(); for (const e of EXERCISES) { const n = flat(e[k]); expect(seen.get(n), `${e.id}: ${n}`).toBeUndefined(); seen.set(n, e.id) } }
})
test('every entry is complete and valid', () => {
  for (const e of EXERCISES) {
    expect(exercise.safeParse(e).success, e.id).toBe(true); expect(e.id, e.id).toMatch(/^[a-z0-9-]{2,60}$/)
    expect(e.primary.length, e.id).toBeGreaterThan(0); expect(e.equipment.length, e.id).toBeGreaterThan(0); expect(TYPES, e.id).toContain(e.type)
    expect(e.primary.filter(m => e.secondary.includes(m)), e.id).toEqual([]); expect(e.anim!.length, e.id).toBeLessThanOrEqual(40)
    expect(e.name + e.en, e.id).not.toMatch(/undefined| {2}|—|'/); expect(e.name.length, e.id).toBeLessThan(90)
    if (e.measure === 'distanceTime') expect(e.type, e.id).toBe('cardio')
  }
})
test('every exercise is explained in both languages, in the same shape', () => {
  for (const e of EXERCISES) {
    const fr = howTo(e, 'fr')!, en = howTo(e, 'en')!
    for (const h of [fr, en]) { expect(h?.setup.length, e.id).toBeGreaterThan(15); expect(h.steps.length, e.id).toBeGreaterThanOrEqual(2); expect(h.steps.length, e.id).toBeLessThanOrEqual(4); expect([1, 2], e.id).toContain(h.mistakes.length); expect([h.setup, ...h.steps, ...h.mistakes, ...h.variant].join(' '), e.id).not.toMatch(/undefined|[|=#—]/) }
    expect([fr.steps.length, fr.mistakes.length, fr.variant.length], e.id).toEqual([en.steps.length, en.mistakes.length, en.variant.length])
    expect(fr.setup, e.id).not.toBe(en.setup)
  }
  const used = new Set(EXERCISES.map(e => e.how)), stems = new Set(EXERCISES.map(e => e.stem)); expect(families().filter(f => !used.has(f))).toEqual([]); expect(noteIds().filter(n => !n.startsWith('~') && !stems.has(n))).toEqual([])
})
test('every exercise has an animation, and no figure leaves the frame or bends its bones', () => {
  for (const a of new Set(EXERCISES.map(e => e.anim!))) {
    const m = moveOf(a); expect(m, a).toBeTruthy(); expect(m!.k.length, a).toBeGreaterThan(1)
    for (let i = 0; i < m!.k.length - (m!.loop ? 0 : 1); i++) for (const t of [0, 0.5, 0.99]) for (const s of draw(m!, poseAt(m!, i + t), ['chest'], ['abs'])) expect(s.d, `${a} ${i}`).not.toMatch(/NaN|undefined|Infinity/)
    // The number of strokes must not change on the way: the page only updates their shape.
    const n = m!.k.map((_, i) => draw(m!, poseAt(m!, Math.min(i, m!.k.length - 1.001 + (m!.loop ? 1 : 0))), [], []).length); expect(new Set(n).size, a).toBe(1)
  }
  const bases = new Set(EXERCISES.map(e => e.anim!.split('+')[0])); expect(Object.keys(ALL_MOVES).filter(k => !bases.has(k))).toEqual([])
  expect(moveOf('nope')).toBeNull(); expect(moveOf('constructor')).toBeNull(); expect(moveOf('curl')).toBeTruthy()
})
const top = (q: string, n = 60) => findExercises(EXERCISES, q).slice(0, n).map(e => e.id)
test('one arm is found however it is said', () => {
  for (const q of ['rowing un bras', 'rowing à un bras', 'rowing unilatéral', 'one-arm row', 'single arm row', 'unilateral row']) expect(top(q), q).toContain('db-row')
  const all = ['un bras', 'à un bras', 'one-arm', 'single-arm'].map(q => top(q, 2000).sort()); for (const l of all) expect(l).toEqual(all[0])
  expect(all[0]).toContain('push-up-one-arm'); expect(all[0]).not.toContain('pistol-squat'); expect(all[0]).not.toContain('bench-press')
  for (const q of ['squat une jambe', 'single-leg squat', 'one leg squat']) expect(top(q), q).toContain('pistol-squat')
  expect(top('unilatéral', 2000)).toEqual(expect.arrayContaining(['pistol-squat', 'db-row', 'side-plank']))
})
test('search takes the words people use, plural or not, and puts the usual exercise first', () => {
  const want: [string, string][] = [['tractions', 'pull-up'], ['traction', 'pull-up'], ['pull-ups', 'pull-up'], ['push up', 'push-up'], ['sdt', 'deadlift'], ['rdl', 'rdl'], ['ohp', 'ohp'], ['curl marteau', 'curl-hammer'], ['hammer curl', 'curl-hammer'], ['hip thrust', 'hip-thrust'], ['leg press', 'leg-press'], ['gainage', 'plank'], ['elevations laterales', 'lateral-raise'], ['dips', 'dip']]
  for (const [q, id] of want) expect(top(q, 1)[0], q).toBe(id)
  expect(top('biceps poulie')).toContain('curl-cable'); expect(top('trx')).toContain('trx-row'); expect(top('zzzz')).toEqual([])
})
test('searching a thousand exercises stays far below one frame', () => { findExercises(EXERCISES, 'a b'); const t = performance.now(); for (let i = 0; i < 50; i++) findExercises(EXERCISES, 'developpe haltere un bras'); expect((performance.now() - t) / 50).toBeLessThan(16) })
test('filters: any choice within a group, every group together', () => {
  const l = EXERCISES.filter(e => matches(e, { muscles: ['chest', 'triceps'], equipment: ['cable', 'band'], types: ['isolation'] }))
  expect(l.length).toBeGreaterThan(10); for (const e of l) { expect(e.primary.some(m => m === 'chest' || m === 'triceps')).toBe(true); expect(e.equipment.some(x => x === 'cable' || x === 'band')).toBe(true); expect(typeOf(e)).toBe('isolation') }
  const own = { id: 'my-1', en: 'x', name: 'x', primary: ['chest'], secondary: [], equipment: ['machine'], measure: 'weightReps', ownEquipment: ['Presse bleue'] } as CatalogExercise
  expect(matches(own, { equipment: ['Presse bleue'] })).toBe(true); expect(doable(own, ['machine'])).toBe(false); expect(doable(own, ['machine'], ['Presse bleue'])).toBe(true)
})
test('what the gym has decides what is offered', () => {
  const can = (id: string, ...have: string[]) => doable(exerciseById.get(id)!, have)
  expect(can('goblet-squat', 'kettlebell')).toBe(true); expect(can('goblet-squat', 'dumbbell')).toBe(true); expect(can('goblet-squat', 'barbell')).toBe(false)
  expect(can('lunge')).toBe(true); expect(can('push-up')).toBe(true); expect(can('bench-press', 'barbell')).toBe(false); expect(can('bench-press', 'barbell', 'bench')).toBe(true); expect(can('bench-press-bands', 'barbell', 'bench')).toBe(false)
  for (const e of EXERCISES) expect(doable(e, EQUIPMENT), e.id).toBe(true)
  const copy = { ...exercise.parse(exerciseById.get('goblet-squat')), id: 'my-2', en: 'x', baseId: 'goblet-squat' } as CatalogExercise; expect(doable(copy, ['kettlebell'])).toBe(true); expect(typeOf(copy)).toBe('compound')
})
const w = (exerciseId: string, ...sets: object[]): Workout => ({ date: '2026-12-01', name: 'x', exercises: [{ exerciseId, name: 'x', sets: sets.map(s => ({ type: 'work', done: true, ...s })) }] }) as Workout
test('ladders: every rung exists, and climbs from the history', () => {
  for (const k of ladderIds) for (const [id] of LADDERS[k]) expect(exerciseById.has(id), id).toBe(true)
  expect(ladderState('push', []).reached).toBe(0); expect(ladderState('push', []).rungs[0]!.state).toBe('next')
  const s = ladderState('push', [w('push-up', { reps: 10 }, { reps: 16 })]); expect(s.reached).toBe(4); expect(s.rungs.map(r => r.state).slice(0, 5)).toEqual(['passed', 'passed', 'passed', 'reached', 'next']); expect(s.rungs[3]!.best).toBe(16)
  // Help, unticked sets, warm-ups and the weaker side do not count.
  expect(ladderState('pull', [w('pull-up', { reps: 9, assisted: true }, { reps: 9, done: false }, { reps: 9, type: 'warmup' })]).reached).toBe(0)
  expect(ladderState('squat', [w('pistol-squat', { reps: 6, repsRight: 3 })]).rungs.find(r => r.id === 'pistol-squat')!.best).toBe(3)
  expect(ladderState('core', [w('plank', { sec: 75 })]).reached).toBe(1)
})
test('new fields are optional, so older records still load', () => {
  expect(exercise.parse({ name: 'x', primary: [], equipment: ['other'], measure: 'reps' }).baseId).toBeUndefined(); expect(gym.parse({ name: 'x' }).ownEquipment).toBeUndefined(); expect(exercisePref.parse({})).toEqual({})
})
