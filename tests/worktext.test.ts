import { describe, expect, test } from 'vitest'
import { EXERCISES, type CatalogExercise } from '../shared/src/exercises.ts'
import { workout } from '../shared/src/schema.ts'
import { dayIn, exercisesOf, matchText, readWorkout, type ReadOptions, type TextSet } from '../shared/src/worktext.ts'

const today = '2026-12-30', read = (t: string, o: Partial<ReadOptions> = {}) => readWorkout(t, { all: EXERCISES, today, ...o }), r2 = (n: number) => Math.round(n * 100) / 100
/** One set on a few signs: W warm-up, D drop, 8-10 a range, /8 the other side, @80 kilos, s seconds, m metres, r reps left, ! to failure, * with help. */
const say = (s: TextSet) => `${s.type === 'work' ? '' : s.type[0]!.toUpperCase()}${s.reps ?? ''}${s.repsMax ? `-${s.repsMax}` : ''}${s.repsRight ? `/${s.repsRight}` : ''}${s.kg != null ? `@${r2(s.kg)}` : ''}${s.sec ? ` ${s.sec}s` : ''}${s.distanceM ? ` ${s.distanceM}m` : ''}${s.rir != null ? `r${s.rir}` : ''}${s.failure ? '!' : ''}${s.assisted ? '*' : ''}`.trim()
const sets = (t: string, o?: Partial<ReadOptions>) => read(t, o).items.map(i => [i.exerciseId, i.sets.map(say).join(' ')]), one = (t: string, o?: Partial<ReadOptions>) => { const l = sets(t, o); expect(l, t).toHaveLength(1); return l[0]![1] }
const times = (n: number, s: string) => Array(n).fill(s).join(' ')

test('the example of the feature', () => {
  expect(sets('Développé couché 3x8 80 kg, 1x6 85 / Tractions 10 8 6 / course 20 min 3,5 km')).toEqual([['bench-press', '8@80 8@80 8@80 6@85'], ['pull-up', '10 8 6'], ['running', '1200s 3500m']])
})
describe('sets, reps and loads in every order', () => {
  test.each([
    ['couché 3x8 80 kg', times(3, '8@80')], ['couché 3 x 8 x 80', times(3, '8@80')], ['couché 3×8 à 80kg', times(3, '8@80')], ['couché 3x8@80', times(3, '8@80')], ['couché 80kg 3x8', times(3, '8@80')], ['couché 80*8*3', times(3, '8@80')], ['couché 80kgx8x3', times(3, '8@80')], ['COUCHÉ 80KG 3X8', times(3, '8@80')], ['couché 3 fois 8 à 80 kilos', times(3, '8@80')],
    ['couché 3 séries de 8 à 80 kg', times(3, '8@80')], ['couché 80 kg 3 séries de 8 répétitions', times(3, '8@80')], ['couché 3 sets of 8 @ 80', times(3, '8@80')], ['3x8 couché 80kg', times(3, '8@80')], ['3 séries de 8 à 80 kg couché', times(3, '8@80')], ['couché 3x8 82,5', times(3, '8@82.5')], ['couché 3x8 82.5kg', times(3, '8@82.5')], ['couché 3x8 (80 kg)', times(3, '8@80')],
    ['couché 80x8, 85x6, 90x4', '8@80 6@85 4@90'], ['couché 80x8 85x6 90x4', '8@80 6@85 4@90'], ['couché 80-8 85-6 90-4', '8@80 6@85 4@90'], ['couché 8x80, 6x85, 4x90', '8@80 6@85 4@90'], ['couché 12 x 60 / 10 x 70 / 8 x 80', '12@60 10@70 8@80'], ['couché 8 reps 80kg, 6 reps 90kg', '8@80 6@90'], ['couché 80kg 8 reps 85kg 6 reps', '8@80 6@85'],
    ['couché 80kg 8/8/7', '8@80 8@80 7@80'], ['couché : 60 kg : 10, 10, 8', '10@60 10@60 8@60'], ['couché 10, 10, 8 à 60 kg', '10@60 10@60 8@60'], ['couché 10-10-8 60', '10@60 10@60 8@60'], ['couché 3x8 80, 85, 90', '8@80 8@85 8@90'], ['couché 3x8 (60, 65, 70)', '8@60 8@65 8@70'], ['couché 3 x 8 à 80 kg , 80 kg , 82,5 kg', '8@80 8@80 8@82.5'], ['couché 3x12/10/8 150/160/170kg', '12@150 10@160 8@170'],
    ['couché 4 séries : 80kg x8, 80kg x8, 85kg x6, 85kg x5', '8@80 8@80 6@85 5@85'], ['couché 1 série de 12 à 40kg puis 3 séries de 8 à 60kg', `12@40 ${times(3, '8@60')}`], ['couché 40kg 3x10 45kg 3x8', `${times(3, '10@40')} ${times(3, '8@45')}`], ['couché 3x12, 14 kg', times(3, '12@14')], ['couché 100kg 1 rep', '1@100'], ['couché 4x(8-12) 60kg', times(4, '8-12@60')], ['couché 4x6-8 80kg', times(4, '6-8@80')], ['couché 3x8', times(3, '8')],
  ])('%s', (t, want) => expect(one(t)).toBe(want))
  test('one line per set, with or without "Série 1", or numbers under the name', () => {
    expect(sets('squat\n80kg x 5\n90 x 5\n100x4 dur\ndéveloppé couché\nSérie 1 : 60 kg x 10\nSérie 2 : 70 kg x 8')).toEqual([['squat', '5@80 5@90 4@100'], ['bench-press', '10@60 8@70']]); expect(sets('Développé couché\n3x8\n80kg')).toEqual([['bench-press', times(3, '8@80')]])
    expect(sets('Bench\nSet 1: 8 reps 80 kg\nSet 2: 6 reps 85 kg')).toEqual([['bench-press', '8@80 6@85']]); expect(read('squat\n100x4 dur').items[0]!.note).toBe('dur')
  })
})
describe('bodyweight, help, effort, sides', () => {
  test.each([
    ['tractions 10 8 6', '10 8 6'], ['tractions: 10/8/6', '10 8 6'], ['tractions 10, 8, 6', '10 8 6'], ['tractions 10-8-6', '10 8 6'], ['tractions 5 séries (10/8/8/7/6)', '10 8 8 7 6'], ['tractions 3x10', '10 10 10'], ['tractions 3x12 pdc', '12 12 12'], ['chin ups bwx12, bwx10, bwx8', '12 10 8'], ['20 pompes', '20'], ['pompes 4 x 15', '15 15 15 15'], ['10 reps x3 pompes', '10 10 10'],
    ['tractions 4x6 +10kg', times(4, '6@10')], ['dips 3x8 lesté 20 kg', times(3, '8@20')], ['Dips BW+25 3x8', times(3, '8@25')], ['Dips lestés +20kg 3x8', times(3, '8@20')], ['tractions 3x8 -20 kg', times(3, '8@20*')], ['tractions 3x8 aide 15 kg', times(3, '8@15*')], ['tractions assistées 3x8 -20 kg', times(3, '8@20*')], ['tractions élastique 3x8', times(3, '8*')],
    ['squat 5x5 100kg rpe 8', times(5, '5@100r2')], ['squat 5x5 100kg @8', times(5, '5@100r2')], ['squat 5x5 @ 100kg (RPE 8,5)', times(5, '5@100r1.5')], ['squat 5x5 100 rir 2', times(5, '5@100r2')], ['squat 5x5 100kg 2 RIR', times(5, '5@100r2')], ['squat 5x5 @100', times(5, '5@100')], ['squat 5x5 100kg @8-9', times(5, '5@100r2')],
    ['tractions 3xmax', '! ! !'], ['curl 3 x max 12kg', '@12! @12! @12!'], ['fentes 3x10 par jambe 16kg', times(3, '10/10@16')], ['Bulgarian split squats 3x10 each leg 20 lb', times(3, '10/10@9.07')], ['couché échauffement 1x12 40 kg, puis 3x8 80 kg, dégressive 1x12 60kg', `W12@40 ${times(3, '8@80')} D12@60`],
  ])('%s', (t, want) => expect(one(t)).toBe(want))
  test('rest and tempo belong to the exercise, not to a set', () => {
    for (const t of ['curl 3x12 14 kg, repos 90s', "curl 3x12 14 kg r=1'30", 'curl 3x12 14 kg rest 1:30', 'curl 3x12 14kg 90 s de repos', 'curl 3x12 14 kg repos: 90']) { const i = read(t).items[0]!; expect(i.restSec, t).toBe(90); expect(i.sets.map(say).join(' ')).toBe(times(3, '12@14')) }
    expect(read('curl 3x8-10 12 kg tempo 3-1-1-0').items[0]).toMatchObject({ tempo: '3-1-1-0' }); expect(read('Presse 4x12 150 kg, 2 min de repos').items[0]!.restSec).toBe(120)
  })
})
describe('time and distance', () => {
  test.each([
    ['gainage 3x45s', times(3, '45s')], ['3 x 1 min gainage', times(3, '60s')], ["gainage 1'30", '90s'], ['gainage 60 45 30', '60s 45s 30s'], ['planche 2 min', '120s'], ['Planche 1min x3', times(3, '60s')], ['gainage 3x45', times(3, '45s')], ["gainage 3x1'", times(3, '60s')], ['Plank 1:15', '75s'],
    ['Ran 5k in 25:30', '1530s 5000m'], ['5 km de course en 25 min', '1500s 5000m'], ['course 10 km en 1h02', '3720s 10000m'], ['marche 1h20 6 km', '4800s 6000m'], ["Vélo 20 km 45'", '2700s 20000m'], ['Run 5 miles 45 min', '2700s 8047m'], ['course 4x400m 1:30 repos 2 min', times(4, '90s 400m')], ['Rowing machine 500m 1:50, 500m 1:52', '110s 500m 112s 500m'], ['corde à sauter 5 min', '300s'], ['2km natation', '2000m'], ['footing 45 min facile', '2700s'],
    ['burpees 5 min', '300s'], ['Farmer walk 4x40m 32 kg', times(4, '@32 40m')],
  ])('%s', (t, want) => expect(one(t)).toBe(want))
  test('a bare number on a run is read, and shown as doubtful', () => { const i = read('course 30').items[0]!; expect(say(i.sets[0]!)).toBe('1800s'); expect(i.doubt).toBe(true); expect(read('course 5', { miles: true }).items[0]!.sets[0]!.sec).toBe(300) })
})
describe('several on one line, supersets, lists', () => {
  test.each([
    ['10 pompes, 20 squats, 30 burpees', [['push-up', '10'], ['squat', '20'], ['burpee', '30']]], ['10 tractions 20 dips 30 pompes', [['pull-up', '10'], ['dip', '20'], ['push-up', '30']]], ['3x10 squat 60kg, 3x12 curl 10kg', [['squat', times(3, '10@60')], ['curl-barbell', times(3, '12@10')]]],
    ['squat barre 4x8 à 80kg, presse 3x12 à 150 kg et leg curl 3x12 à 35 kg', [['squat', times(4, '8@80')], ['leg-press', times(3, '12@150')], ['leg-curl-lying', times(3, '12@35')]]], ['3x12 leg press 120kg / 3x15 mollets 60kg', [['leg-press', times(3, '12@120')], ['calf-raise', times(3, '15@60')]]], ['Squat 5x5 100kg; bench 5x5 80kg', [['squat', times(5, '5@100')], ['bench-press', times(5, '5@80')]]],
  ])('%s', (t, want) => expect(sets(t as string)).toEqual(want))
  test('supersets by letter, by word, by plus', () => {
    const g = (t: string) => read(t).items.map(i => i.group); expect(g('A1. Curl 3x12 12kg\nA2. Extension triceps 3x12 25kg\nB1. Mollets 4x20 60kg\nB2. Abdos 3x20\nC. Gainage 1 min')).toEqual(['A', 'A', 'B', 'B', undefined])
    expect(g('superset curl 3x12 10kg + triceps poulie 3x12 25kg')).toEqual(['A', 'A']); expect(g('Superset : curl 3x10 12kg, ext triceps 3x10 20kg\nSquat 5x5 100')).toEqual(['A', 'A', undefined]); expect(sets('curl 3x12 10kg + extension triceps 20kg')).toEqual([['curl-barbell', times(3, '12@10')], ['triceps-pushdown', times(3, '12@20')]])
  })
  test('bullets and numbers in front are only that', () => { expect(sets('1. Squat 3x5 100\n2) Couché 3x5 80\n- Fentes : 3 x 10\n• Gainage : 4 x 45 sec\n* Pompes 20').map(x => x[0])).toEqual(['squat', 'bench-press', 'lunge', 'plank', 'push-up']) })
})
describe('day, name, length, notes', () => {
  test('before the first exercise', () => {
    expect(read('Push lundi 1h10\nDéveloppé couché 3x8 80')).toMatchObject({ name: 'Push', date: '2026-12-28', durationSec: 4200, items: [{ exerciseId: 'bench-press' }] }); expect(read('Séance dos/biceps du 27 décembre\nTractions 4x8')).toMatchObject({ name: 'Séance dos/biceps', date: '2026-12-27' })
    expect(read('Dimanche 20/12/2026 - Jambes\nSquat 4x6 90')).toMatchObject({ name: 'Jambes', date: '2026-12-20' }); expect(read('Yesterday\nBench 3x5 80')).toMatchObject({ date: '2026-12-29' }); expect(read('28 décembre : couché 3x8 70')).toMatchObject({ date: '2026-12-28', items: [{ exerciseId: 'bench-press' }] }); expect(read('Workout A\nSquat 3x5 100').name).toBe('Workout A')
    expect(sets('Aujourd’hui j’ai fait 3 séries de 10 pompes et 20 min de vélo')).toEqual([['push-up', '10 10 10'], ['cycling', '1200s']])
  })
  test('days, never later than today', () => {
    const d = (t: string) => dayIn(t, today)?.date; expect(['hier', 'avant-hier', 'mercredi', 'jeudi', 'le 31/12', '31/12/2026', 'Dec 28', 'le 1er janvier', '2026-12-01', '15/12 Pull'].map(d)).toEqual(['2026-12-29', '2026-12-28', '2026-12-30', '2026-12-24', '2025-12-31', '2026-12-31', '2026-12-28', '2026-01-01', '2026-12-01', '2026-12-15'])
    for (const t of ['Mon couché 3x8', 'tractions 10/8/6', 'squat 8/10', 'marche 5 km', 'curl 12/10']) expect(d(t), t).toBeUndefined()
  })
  test('what is not an exercise is kept as a note', () => { const r = read('Tractions 4x8\nRowing barre 4x10 60kg, dernière série difficile\nbonne séance, un peu fatigué\nDurée : 55 min'); expect(r.items).toHaveLength(2); expect(r.items[1]!.note).toBe('dernière série difficile'); expect(r.notes).toEqual(['bonne séance, un peu fatigué']); expect(r.durationSec).toBe(3300) })
  test('nothing, noise and very long texts do not break it', () => { for (const t of ['', '   \n\n', '???', '/////', '3x', 'x x x', '@', '100', '3x8', ',,,', 'a'.repeat(5000), '9'.repeat(400), 'squat '.repeat(3000)]) expect(() => read(t)).not.toThrow(); expect(read('').items).toEqual([]) })
})
describe('which exercise', () => {
  const id = (t: string, used?: Map<string, number>) => matchText(t, EXERCISES, used)
  test('everyday words, both languages, short names', () => {
    const want = { 'développé couché': 'bench-press', bench: 'bench-press', dc: 'bench-press', sdt: 'deadlift', 'dead lift': 'deadlift', ohp: 'ohp', rdl: 'rdl', footing: 'running', vélo: 'cycling', rameur: 'rowing-machine', 'tirage poitrine': 'lat-pulldown', 'barre au front': 'skull-crusher', 'presse 45°': 'leg-press', 'db curls': 'curl-db', rowing: 'barbell-row', 'incliné haltères': 'db-incline-press', 'hip thrust': 'hip-thrust', 'pull-ups': 'pull-up', ischios: 'leg-curl-lying' }
    for (const [t, w] of Object.entries(want)) { expect(id(t).id, t).toBe(w); expect(id(t).sure, t).toBe(true) }
  })
  test('typing mistakes', () => { for (const [t, w] of [['devloppé couché', 'bench-press'], ['tration', 'pull-up'], ['bensh press', 'bench-press'], ['squatt', 'squat'], ['soulever de terre', 'deadlift'], ['leg extention', 'leg-extension'], ['élévation latérales', 'lateral-raise']] as const) expect(id(t).id, t).toBe(w) })
  test('nobody knows it, or only half: said, not guessed', () => { expect(id('truc bizarre')).toEqual({ id: null, sure: false, others: [] }); expect(id('machine convergente matrix').sure).toBe(false); expect(id('').id).toBeNull() })
  test('between look-alikes, the one this person does; one’s own exercise by its name', () => {
    expect(id('couché', new Map([['db-bench-press', 9]])).id).toBe('db-bench-press'); expect(id('squat', new Map([['bulgarian-split-squat', 30]])).id).toBe('squat'); expect(id('couché').others).toContain('db-bench-press')
    const mine = [{ id: 'my-1', name: 'Presse bleue du fond', en: 'Presse bleue du fond', primary: ['quads'], secondary: [], equipment: ['machine'], measure: 'weightReps' } as unknown as CatalogExercise, ...EXERCISES]; expect(matchText('presse bleue du fond', mine)).toMatchObject({ id: 'my-1', sure: true }); expect(matchText('presse bleue', mine).id).toBe('my-1')
  })
  test('rowing in metres is the machine, in kilos the bar', () => { expect(sets('row 2000m 7:45')).toEqual([['rowing-machine', '465s 2000m']]); expect(sets('row 3x8 60kg')).toEqual([['barbell-row', times(3, '8@60')]]) })
  test('a choice made by hand holds, and decides what the numbers mean', () => {
    const t = 'truc 3x45'; expect(read(t).items[0]).toMatchObject({ key: 'truc', exerciseId: null }); const i = read(t, { chosen: { truc: 'plank' } }).items[0]!; expect(i).toMatchObject({ exerciseId: 'plank', sure: true }); expect(i.sets.map(say)).toEqual(['45s', '45s', '45s']); expect(read('squat 3x5 100', { chosen: { squat: null } }).items[0]).toMatchObject({ exerciseId: null, sure: true, measure: 'weightReps' })
  })
})
describe('pounds', () => {
  test('written, or the unit of the exercise', () => {
    expect(one('Deadlift 1x5 315lb')).toBe('5@142.88'); expect(one('Bench 135x5, 155x5, 185x3 lb')).toBe('5@61.24 5@70.31 3@83.91'); expect(one('Bench 3x5 135', { unitOf: () => 'lb' })).toBe(times(3, '5@61.24')); expect(one('Bench 3x5 60 kg', { unitOf: () => 'lb' })).toBe(times(3, '5@60'))
    expect(sets('leg press 3x10 200\nsquat 3x5 100', { unitOf: id => id === 'leg-press' ? 'lb' : 'kg' })).toEqual([['leg-press', times(3, '10@90.72')], ['squat', times(3, '5@100')]])
  })
})
describe('told after the workout, the way it is said', () => {
  const push = 'Aujourd\'hui \n\nEchauffement\n\nPompes 3x10\n\nSéance :\n\nDévelopper incliné a la Smith 4x10 - 10kg de chaque côté \n\nDévelopper militaire bar 4x10 5kg de chaque côté \nJ’ai fais 1 x 10, 1x 8 et 2x6\n\nÉlévation latéral altère 4x5 a 8kg\n\nCircuit de fin :\n\nExtension triceps poulie 3x10 a 13,5kg\nPompe diamant\n\nY a que pompe diamant où j’ai fait 5 rep, 1 rep, 1 rep'
  test('titles, plates on each side, what was really done', () => {
    const r = read(push); expect(r.date).toBe(today); expect(r.notes).toEqual([]); expect(r.items.every(i => i.sure && !i.doubt)).toBe(true)
    expect(sets(push)).toEqual([['push-up', times(3, 'W10')], ['smith-incline', times(4, '10@35')], ['ohp', '10@30 8@30 6@30 6@30'], ['lateral-raise', times(4, '5@8')], ['triceps-pushdown', times(3, '10@13.5')], ['push-up-diamond', '5 1 1']])
    expect(r.items.map(i => i.group)).toEqual([undefined, undefined, undefined, undefined, 'A', 'A']); expect(r.items.map(i => i.barKg)).toEqual([undefined, 15, 20, undefined, undefined, undefined])
    expect(sets('Smith incliné 4x10 10kg par côté', { barKgOf: () => 7 })).toEqual([['smith-incline', times(4, '10@27')]])
  })
  test('a side is a side for dumbbells, and a leg is a leg', () => { expect(sets('Curl haltères 3x10 12 kg de chaque côté')[0]![1]).toMatch(/@12/); expect(one('fentes 3x10 par jambe 16kg')).toBe(times(3, '10/10@16')) })
  test('a warm-up without a title after it ends at the first gap', () => { expect(sets('Échauffement\nPompes 2x10\n\nSquat 5x5 100kg\nJ’ai fait 5, 5, 4')).toEqual([['push-up', 'W10 W10'], ['squat', '5@100 5@100 4@100']]) })
  test('"j’ai fait" before another exercise is that exercise', () => { expect(sets('Squat 3x8 80kg\nJ’ai fait 20 min de vélo')).toEqual([['squat', times(3, '8@80')], ['cycling', '1200s']]); expect(sets('Squat 3x8 80kg\nCurl 3x10 10kg\nSauf le squat où j’ai fait 8, 6, 5')).toEqual([['squat', '8@80 6@80 5@80'], ['curl-barbell', times(3, '10@10')]]) })
  test('spoken in one go, numbers in words', () => {
    expect(sets('développé couché quatre séries de dix à soixante kilos ensuite tractions trois fois huit et après gainage 3 fois 45 secondes')).toEqual([['bench-press', times(4, '10@60')], ['pull-up', times(3, '8')], ['plank', times(3, '45s')]])
    expect(sets('développé militaire à la barre 4 fois 10 à 5 kilos de chaque côté j’ai fait 10 8 6 et 6')).toEqual([['ohp', '10@30 8@30 6@30 6@30']]); expect(sets('bench press three sets of ten at sixty kilos')).toEqual([['bench-press', times(3, '10@60')]]); expect(read('Marche à quatre pattes 3x30s').items[0]!.name).toBe('Marche à quatre pattes')
  })
  test('two circuits stay two', () => { expect(read('Circuit :\nPompes 3x10\nDips 3x8\n\nSuperset\nCurl 3x10 10kg\nMollets 3x20').items.map(i => i.group)).toEqual(['A', 'A', 'B', 'B']) })
})
test('it becomes a workout that can be saved', () => {
  const r = read('Push\nA1. Développé couché 3x8 80 kg repos 2 min\nA2. truc 3x10\nTractions 3xmax\nCourse 20 min 3,5 km'), e = exercisesOf(r.items, i => i.exerciseId ? { id: i.exerciseId, name: i.name } : null), w = workout.parse({ date: today, name: r.name, exercises: e })
  expect(w.exercises.map(x => [x.exerciseId, x.sets.length, x.restSec])).toEqual([['bench-press', 3, 120], ['pull-up', 3, undefined], ['running', 1, undefined]]); expect(w.exercises.every(x => x.sets.every(s => s.done))).toBe(true)
})
