import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { TYPES, doable, EXERCISES, exerciseById, findExercises, grouped, matches, typeOf, usual, type CatalogExercise } from '@openlife/shared/exercises.ts'
import { COMMON } from '@openlife/shared/catalog/common.ts'
import { FIRST } from '@openlife/shared/catalog/first.ts'
import { fromRow, toRow } from '@openlife/shared/catalog/rows.ts'
import { matchExercise } from '@openlife/shared/import.ts'
import { howTo, families, noteIds } from '@openlife/shared/howto/index.ts'
import { LADDERS, ladderIds, ladderState } from '@openlife/shared/ladders.ts'
import { EQUIPMENT, exercise, exercisePref, gym, type Workout } from '@openlife/shared/schema.ts'
import { ALL_MOVES, WORDS, moveOf } from '../web/src/anim/resolve.ts'
import { draw, poseAt } from '../web/src/anim/rig.ts'

const first = JSON.parse(readFileSync(new URL('./fixtures/first-exercises.json', import.meta.url), 'utf8')) as Record<string, [string, boolean, string, string]>
test('no id that people already use has gone or is counted differently', () => {
  for (const [id, [measure, perSide, name, en]] of Object.entries(first)) { const e = exerciseById.get(id); expect(e, id).toBeTruthy(); expect([e!.measure, !!e!.perSide, e!.name, e!.en], id).toEqual([measure, perSide, name, en]) }
  for (const id of COMMON) expect(exerciseById.has(id), id).toBe(true)
})
test('more than 5,600 exercises, none twice under two names', () => {
  expect(EXERCISES.length).toBeGreaterThan(5600)
  const flat = (s: string) => s.toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim()
  for (const k of ['name', 'en'] as const) { const seen = new Map<string, string>(); for (const e of EXERCISES) { const n = flat(e[k]); expect(seen.get(n), `${e.id}: ${n}`).toBeUndefined(); seen.set(n, e.id) } }
})
test('every entry is complete and valid', () => {
  for (const e of EXERCISES) {
    expect(exercise.safeParse(e).success, e.id).toBe(true); expect(e.id, e.id).toMatch(/^[a-z0-9-]{2,60}$/)
    expect(e.primary.length, e.id).toBeGreaterThan(0); expect(e.equipment.length, e.id).toBeGreaterThan(0); expect(TYPES, e.id).toContain(e.type)
    expect(e.primary.filter(m => e.secondary.includes(m)), e.id).toEqual([]); expect(e.anim!.length, e.id).toBeLessThanOrEqual(40)
    expect(e.name + e.en, e.id).not.toMatch(/undefined| {2}|—|'| ,/); expect(e.name.length, e.id).toBeLessThan(78); expect(e.en.length, e.id).toBeLessThan(78); expect(e.name[0], e.id).toMatch(/[\p{Lu}\d]/u); expect(e.en[0], e.id).toMatch(/[\p{Lu}\d]/u)
    // One load at a time: a lift done with dumbbells does not ask for a barbell too.
    expect(e.gear!.filter(g => g.every(x => ['barbell', 'dumbbell', 'kettlebell', 'ezBar', 'trapBar', 'smith'].includes(x))).length, `${e.id} ${e.gear}`).toBeLessThanOrEqual(e.id === 'bench-press-hanging' ? 2 : 1)
    if (e.measure === 'distanceTime') expect(e.type, e.id).toBe('cardio')
  }
})
test('every exercise is explained in both languages, in the same shape', () => {
  for (const e of EXERCISES) {
    const fr = howTo(e, 'fr')!, en = howTo(e, 'en')!
    for (const h of [fr, en]) { expect(h?.setup.length, e.id).toBeGreaterThan(15); expect(h.steps.length, e.id).toBeGreaterThanOrEqual(2); expect(h.steps.length, e.id).toBeLessThanOrEqual(4); expect([1, 2], e.id).toContain(h.mistakes.length); expect([h.setup, ...h.steps, ...h.mistakes, ...h.variant].join(' '), e.id).not.toMatch(/undefined|[|=#—]/) }
    expect([fr.steps.length, fr.mistakes.length, fr.variant.length], e.id).toEqual([en.steps.length, en.mistakes.length, en.variant.length])
    expect(fr.setup, e.id).not.toBe(en.setup)
    for (const h of [fr, en]) { const l = [h.setup, ...h.steps, ...h.mistakes, ...h.variant]; expect(new Set(l).size, `${e.id} says a thing twice`).toBe(l.length); for (const t of l) { expect(t, e.id).toMatch(/^[\p{Lu}\d].*[.!)]$/u); expect(t, e.id).not.toMatch(/ {2}|'|\.\.| [,.]/) } }
  }
  const used = new Set(EXERCISES.map(e => e.how)), stems = new Set(EXERCISES.map(e => e.stem)); expect(families().filter(f => !used.has(f))).toEqual([]); expect(noteIds().filter(n => !n.startsWith('~') && !stems.has(n.split('+')[0]))).toEqual([])
})
test('a name says one position only', () => {
  const at = [/\bdebout\b/i, /à genoux|chevalier servant/i, /\bassis\b/i, /allongé|à plat ventre/i], en = [/standing/i, /kneeling/i, /seated/i, /\blying|prone/i]
  for (const e of EXERCISES) if (e.id !== 'spinning') { expect(at.filter(r => r.test(e.name)).length, e.name).toBeLessThan(2); expect(en.filter(r => r.test(e.en)).length, e.en).toBeLessThan(2) }
})
test('the instructions name no gear the exercise does not use', () => {
  const RULES: [RegExp, string[], RegExp?][] = [[/poulie|câble/i, ['cable'], /^rehab-shoulder-pulley/], [/haltères?\b/i, ['dumbbell']], [/kettlebell/i, ['kettlebell']], [/siège|la machine\b|plateau/i, ['machine', 'smith', 'cardio', 'cable']], [/swiss ball/i, ['ball']]]
  for (const e of EXERCISES) { const h = howTo(e, 'fr')!, text = [h.setup, ...h.steps].join(' '); for (const [word, gear, fine] of RULES) if (word.test(text) && !fine?.test(e.id)) expect(e.equipment.some(x => gear.includes(x)), `${e.id}: ${word.exec(text)![0]}`).toBe(true) }
})
test('every exercise has an animation, and no figure leaves the frame or bends its bones', () => {
  for (const a of new Set(EXERCISES.map(e => e.anim!))) {
    const m = moveOf(a); expect(m, a).toBeTruthy(); expect(m!.k.length, a).toBeGreaterThan(1)
    for (let i = 0; i < m!.k.length - (m!.loop ? 0 : 1); i++) for (const t of [0, 0.5, 0.99]) for (const s of draw(m!, poseAt(m!, i + t), ['chest'], ['abs'])) expect(s.d, `${a} ${i}`).not.toMatch(/NaN|undefined|Infinity/)
    // The number of strokes must not change on the way: the page only updates their shape.
    const n = m!.k.map((_, i) => draw(m!, poseAt(m!, Math.min(i, m!.k.length - 1.001 + (m!.loop ? 1 : 0))), [], []).length); expect(new Set(n).size, a).toBe(1)
  }
  const bases = new Set(EXERCISES.map(e => e.anim!.split('+')[0])); expect(Object.keys(ALL_MOVES).filter(k => !bases.has(k))).toEqual([])
  for (const e of EXERCISES) for (const w of e.anim!.split('+').slice(1)) expect(WORDS.has(w), `${e.id}: ${w}`).toBe(true)
  expect(moveOf('nope')).toBeNull(); expect(moveOf('constructor')).toBeNull(); expect(moveOf('curl')).toBeTruthy()
})
const top = (q: string, n = 60) => findExercises(EXERCISES, q).slice(0, n).map(e => e.id)
test('asking for a variant of a usual exercise finds that one before a rarer exercise', () => {
  for (const [q, id] of [['developpe haltere un bras', 'db-bench-press-one'], ['single arm dumbbell bench press', 'db-bench-press-one'], ['squat pause', 'squat-pause'], ['developpe couche prise serree', 'bench-press-close'], ['tractions lestees', 'pull-up-weighted'], ['épaulé', 'power-clean'], ['épaule', 'db-shoulder-press'], ['snatch', 'snatch']] as const) expect(top(q, 3), q).toContain(id)
})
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

// What is drawn against what is asked for. A prop on the left may stand for the gear on the right.
const SHOWN: Record<string, string[]> = { db: ['dumbbell'], kb: ['kettlebell'], bag: ['sandbag', 'bag', 'other'], club: ['club', 'other'], mace: ['club', 'other'], stick: ['other'], cable: ['cable', 'straps', 'rings', 'machine', 'cardio', 'reformer', 'other', 'landmine'], band: ['band', 'sled', 'other', 'machine', 'landmine', 'cardio'], bar: ['barbell', 'ezBar', 'trapBar', 'smith', 'landmine', 'machine', 'other', 'reformer'], lever: ['landmine', 'machine', 'other', 'barbell'], ball: ['ball', 'other'], dome: ['bosu'] }
const DRAWN: Record<string, string[]> = { barbell: ['bar', 'lever'], ezBar: ['bar'], trapBar: ['bar'], smith: ['bar'], dumbbell: ['db'], kettlebell: ['kb'], cable: ['cable'], band: ['band', 'ring', 'tray', 'line'], sandbag: ['bag', 'pad', 'box'], club: ['club', 'mace', 'bar', 'plate'], bosu: ['dome', 'tray'], straps: ['cable'], rings: ['cable'], landmine: ['lever'], sled: ['box'] }
/** Drawn differently on purpose: foam dumbbells in the water, rings seen from above, loads that look like another one, a bar nobody holds. */
const FINE = new Set('aqua-arm-curl aqua-arm-lateral aqua-arm-press ring-fly trx-fly push-up-ring-fly-combo power-stairs belt-squat-kb belt-squat-lm belt-squat-lm-pause belt-squat-lm-wst hip-thrust-lm finger-extension bench-press-hanging shoulder-dislocate-band-low rollout-db calf-raise-wall-iso burpee-bar-over'.split(' '))
test('no animation shows the wrong implement', () => {
  for (const e of EXERCISES) if (!FINE.has(e.id)) {
    const m = moveOf(e.anim)!, kinds = new Set((m.p ?? []).filter(p => !(p.k === 'bar' && (p.r ?? 13) <= 5)).map(p => p.k as string)), all = new Set((m.p ?? []).map(p => p.k as string))
    for (const k of kinds) if (SHOWN[k]) expect(SHOWN[k]!.some(x => (e.equipment as string[]).includes(x)), `${e.id} (${e.anim}) shows a ${k} for ${e.equipment}`).toBe(true)
    for (const g of e.gear!) if (g.every(x => DRAWN[x])) expect(g.some(x => DRAWN[x]!.some(k => all.has(k))), `${e.id} (${e.anim}) does not show ${g}`).toBe(true)
  }
})
test('combinations that make no sense do not exist', () => {
  const has = (e: CatalogExercise, ...m: string[]) => m.every(x => e.mods?.includes(x))
  for (const e of EXERCISES) for (const [a, b] of [['one', 'alt'], ['wide', 'close'], ['top', 'bot'], ['pause', 'pulse'], ['pause', 'speed'], ['tempo', 'speed'], ['seat', 'tall'], ['seat', 'half'], ['seat', 'split'], ['tall', 'half'], ['sup', 'neutral'], ['nst', 'wst'], ['hi', 'lo'], ['one', 'leg']] as const) expect(has(e, a, b), `${e.id}: ${a} and ${b}`).toBe(false)
  for (const e of EXERCISES) { expect(e.mods?.length ?? 0, e.id).toBeLessThanOrEqual(3); if (e.type === 'hold') expect(e.mods?.some(m => ['tempo', 'speed', 'half1', 'pulse', 'top', 'bot', 'neg'].includes(m)) ?? false, e.id).toBe(false); if (e.measure === 'distanceTime') expect(e.mods, e.id).toBeUndefined() }
  // Ways of doing the same lift (slower, paused, half of the way) stay a small part of the whole.
  const ways = EXERCISES.filter(e => e.mods?.some(m => ['pause', 'tempo', 'half1', 'top', 'bot', 'pulse', 'speed', 'neg'].includes(m))).length; expect(ways / EXERCISES.length).toBeLessThan(0.25)
})
test('variants are listed under the exercise they come from, everyday ones have their own row', () => {
  for (const e of EXERCISES) { const g = exerciseById.get(e.group!); expect(g, `${e.id} -> ${e.group}`).toBeTruthy(); expect(g!.group, e.id).toBe(g!.id); if (COMMON.has(e.id)) expect(e.group).toBe(e.id) }
  const rows = grouped(EXERCISES), press = rows.find(r => r.head.id === 'bench-press')!; expect(rows.length).toBeLessThan(EXERCISES.length / 2.5); expect(rows.flatMap(r => [r.head, ...r.more])).toHaveLength(EXERCISES.length); expect(press.more.map(e => e.id)).toContain('bench-press-pause'); expect(press.more.map(e => e.id)).not.toContain('bench-press-incline')
  expect(grouped(findExercises(EXERCISES, 'pompes archer'))[0]!.head.id).toBe('push-up-archer'); expect(grouped(EXERCISES, e => e.id === 'bench-press-pause').some(r => r.head.id === 'bench-press-pause' && !r.more.length)).toBe(true); expect(grouped(EXERCISES, e => e.id === 'bench-press').find(r => r.head.id === 'bench-press')!.more).toHaveLength(press.more.length)
})
test('the app opens with the everyday ones, in lines that lose nothing', () => {
  expect(FIRST.length).toBe(EXERCISES.length); for (const e of EXERCISES) { const r = fromRow(toRow(e)); expect({ ...r, group: r.group }, e.id).toEqual({ ...e, perSide: e.perSide, ...(e.perSide ? {} : { perSide: undefined }) }) }
  const small = EXERCISES.filter(e => COMMON.has(e.id)).map(toRow).join('\n'); expect(small.length).toBeLessThan(40000)
})
test('names written by other apps and everyday words still give the usual exercise', () => {
  const want: Record<string, string> = { 'Bench Press (Barbell)': 'bench-press', 'Bench Press (Dumbbell)': 'db-bench-press', 'Incline Bench Press (Dumbbell)': 'db-incline-press', 'Squat (Barbell)': 'squat', 'Deadlift (Barbell)': 'deadlift', 'Romanian Deadlift (Dumbbell)': 'db-rdl', 'Stiff Leg Deadlift': 'stiff-leg-deadlift-bb', 'Bent Over Row (Barbell)': 'barbell-row', 'Seated Shoulder Press (Dumbbell)': 'db-shoulder-press', 'Triceps Pushdown': 'triceps-pushdown', 'Lat Pulldown (Cable)': 'lat-pulldown', 'Pull Up': 'pull-up', 'Chin Up': 'chin-up', 'Push Up': 'push-up', 'Hammer Curl (Dumbbell)': 'curl-hammer', 'Lateral Raise (Dumbbell)': 'lateral-raise', 'Leg Extension (Machine)': 'leg-extension', 'Lunge (Dumbbell)': 'lunge', 'Hip Thrust (Barbell)': 'hip-thrust', 'Rowing Machine': 'rowing-machine', 'Snatch': 'snatch', 'Développé couché': 'bench-press', 'Tractions': 'pull-up', 'Soulevé de terre': 'deadlift', 'Pompes': 'push-up', 'Gainage': 'plank', 'Fentes': 'lunge', 'Presse à cuisses': 'leg-press' }
  for (const [n, id] of Object.entries(want)) expect(matchExercise(n), n).toBe(id)
  for (const [q, id] of [['bent over row', 'barbell-row'], ['skullcrusher', 'skull-crusher'], ['butterfly', 'pec-deck'], ['malasana', 'deep-squat-hold'], ['militaire', 'ohp'], ['ELEVATIONS laterales', 'lateral-raise'], ['haltere rowing', 'db-row'], ['barre developpe couche', 'bench-press'], ['barre curl', 'curl-barbell'], ['squat', 'squat'], ['row', 'barbell-row'], ['curl', 'curl-db'], ['fente bulgare', 'bulgarian-split-squat'], ['dos', 'pull-up'], ['biceps', 'curl-db'], ['abdos', 'crunch'], ['mollets', 'calf-raise']] as const) expect(top(q, 8), q).toContain(id)
  for (const [q, how] of [['yoga', 'yoga'], ['grossesse', 'prenatal'], ['boxe', 'boxing'], ['reformer', 'reformer'], ['kiné', 'rehab']] as const) expect(findExercises(EXERCISES, q).slice(0, 60).some(e => e.how === how), q).toBe(true)
  // Among the first ten of a short search, no more than a few are variants.
  for (const q of ['squat', 'curl', 'rowing', 'developpe', 'press', 'fentes', 'pompes', 'tractions']) expect(findExercises(EXERCISES, q).slice(0, 10).filter(e => usual(e) === 2).length, q).toBeGreaterThanOrEqual(5)
})
