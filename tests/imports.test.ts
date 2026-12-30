import { deflateRawSync } from 'node:zlib'
import { expect, test } from 'vitest'
import { readApple } from '@openlife/shared/apple.ts'
import { dateOf, importWrites, known, undoImport } from '@openlife/shared/import-apply.ts'
import { columnsOf, fromHevy, monthFirst, readAny, readMapped, wordDate, type Review } from '@openlife/shared/import-more.ts'
import { KINDS, type Kind, type Rec } from '@openlife/shared/schema.ts'
import { zipEntries } from '@openlife/shared/zip.ts'
// Every sample here was written for these tests, after the column names each app uses.
const valid = (p: Review) => expect(p.records.filter(r => !KINDS[r.kind].safeParse(r.data).success)).toEqual([]), d = (p: Review, i = 0) => p.records[i]!.data as any

test('which comes first, the day or the month', () => { expect(monthFirst(['01/02/2026', '12/25/2026'])).toBe(true); expect(monthFirst(['25/12/2026'])).toBe(false); expect(monthFirst(['01/02/2026'])).toBeNull(); expect(wordDate('Thursday, January 4, 2024')).toBe('2024-01-04'); expect(wordDate('mardi 5 mars 2024')).toBe('2024-03-05'); expect(wordDate('mercredi 14 août 2024')).toBe('2024-08-14'); expect(wordDate('Oatmeal')).toBeNull() })
test('Lose It: month first, deleted lines and exercise left out', () => {
  const t = 'Date,Name,Icon,Type,Quantity,Units,Calories,Deleted,Fat (g),Protein (g),Carbohydrates (g),Saturated Fat (g),Sugars (g),Fiber (g),Cholesterol (mg),Sodium (mg)\n02/03/2026,Greek yogurt,Yogurt,Breakfast,170,Grams,100,false,0.7,17,6,0.1,6,0,5,65\n02/03/2026,Old bread,Bread,Lunch,1,Slices,80,true,1,3,15,0,1,1,0,120\n02/03/2026,Running,Run,Exercise,30,Minutes,-300,false,n/a,n/a,n/a,,,,,', p = readAny('food-logs.csv', t)
  expect(p.from).toBe('Lose It'); expect(p.records).toHaveLength(1); expect(d(p)).toMatchObject({ date: '2026-02-03', slot: 'breakfast', name: 'Greek yogurt', grams: 170, nutrients: { energy: 100, protein: 17, carbs: 6, satFat: 0.1, salt: 0.163 } }); expect(p.doubt).toEqual(['dates']); expect(d(readAny('food-logs.csv', t, { monthFirst: false })).date).toBe('2026-03-02'); valid(p)
  const w = readAny('weights.csv', 'Date,Weight,Last Updated,Deleted\n01/15/2026,200,x,false\n01/16/2026,199,x,true'); expect(w).toMatchObject({ unit: 'lb', doubt: ['unit'], monthFirst: true }); expect(w.records).toHaveLength(1); expect(d(w)).toMatchObject({ date: '2026-01-15', kg: 90.72 }); expect(d(readAny('weights.csv', 'Date,Weight\n15/01/2026,90', {})).kg).toBe(90)
})
test('FatSecret: an outline of days, meals and foods', () => {
  const t = 'FatSecret Food Diary\n\nDate,Cals( kcal),Fat( g),Sat( g),Carbs( g),Fiber( g),Sugar( g),Prot( g),Sod( mg)\n"Monday, March 2, 2026","1,250",40,10,150,20,40,70,1500\n Breakfast,300,6,1,50,8,10,12,100\n  Oatmeal,150,3,0.5,27,4,1,5,2\n  40 g\n  Banana,105,0.4,0.1,27,3,14,1.3,1\n  1 medium\n Dinner,400,20,6,10,2,3,40,500\n  Salmon,280,17,3,0,0,0,28,80\n  130 g\n"Tuesday, March 3, 2026",200,5,1,20,2,3,12,100\n Snacks/Other,200,5,1,20,2,3,12,100\n  Bar,200,5,1,20,2,3,12,100', p = readAny('diary.csv', t)
  expect(p.from).toBe('FatSecret'); expect(p.records.map(r => { const x = r.data as any; return [x.date, x.slot, x.name, x.grams ?? null, x.nutrients.energy] })).toEqual([['2026-03-02', 'breakfast', 'Oatmeal', 40, 150], ['2026-03-02', 'breakfast', 'Banana', null, 105], ['2026-03-02', 'dinner', 'Salmon', 130, 280], ['2026-03-03', 'snacks', 'Bar', null, 200]]); expect(d(p).nutrients).toMatchObject({ protein: 5, satFat: 0.5, sugar: 1 }); valid(p)
})
test('Lifesum', () => {
  const p = readAny('food.csv', 'date,meal type,title,brand,serving name,amount,amount in grams,calories,carbs,carbs fiber,carbs sugar,fat,fat saturated,protein,sodium\n2026-03-02,lunch,Chicken wrap,Deli,piece,1,220,480,45,4,5,18,5,30,900\n2026-03-02,snack,Apple,,piece,1,160,83,22,4,16,0,0,0,')
  expect(p.from).toBe('Lifesum'); expect(d(p)).toMatchObject({ slot: 'lunch', name: 'Chicken wrap (Deli)', grams: 220, nutrients: { energy: 480, fiber: 4, sugar: 5, satFat: 5 } }); expect(d(p, 1).slot).toBe('snacks'); valid(p)
})
test('FitNotes: one workout a day, both weight styles, body tracker', () => {
  const p = readAny('fit.csv', 'Date,Exercise,Category,Weight,Weight Unit,Reps,Distance,Distance Unit,Time,Comment\n2026-03-02,Flat Barbell Bench Press,Chest,60,kgs,8,,,,\n2026-03-02,Flat Barbell Bench Press,Chest,62.5,kgs,6,,,,ok\n2026-03-02,Running (Treadmill),Cardio,,,,5000,m,0:30:00,\n2026-03-04,Deadlift,Back,225,lbs,5,,,,'), w = p.records.filter(r => r.kind === 'workout').map(r => r.data as any)
  expect(w.map(x => [x.date, x.name, x.exercises.length])).toEqual([['2026-03-02', 'Chest, Cardio', 2], ['2026-03-04', 'Back', 1]]); expect(w[0].exercises[0].sets).toMatchObject([{ kg: 60, reps: 8 }, { kg: 62.5, reps: 6 }]); expect(w[0].exercises[1].sets[0]).toMatchObject({ sec: 1800, distanceM: 5000 }); expect(w[1].exercises[0].sets[0].kg).toBe(102.06); expect(p.doubt).toEqual([]); valid(p)
  expect(readAny('fit.csv', 'Date,Exercise,Category,Weight (lbs),Reps,Distance,Distance Unit,Time\n2026-03-02,Deadlift,Back,100,5,,,').records.at(-1)!.data).toMatchObject({ exercises: [{ sets: [{ kg: 45.36 }] }] })
  const b = readAny('body.csv', 'Date,Time,Measurement,Value,Unit,Comment\n2026-03-02,08:00:00,Bodyweight,88,kgs,\n2026-03-02,08:00:00,Body Fat,18,%,\n2026-03-02,08:00:00,Waist,90,cm,'); expect(b.counts).toEqual({ weight: 1, measurement: 1 }); valid(b)
})
test('Hevy API pages', () => {
  const p = fromHevy([{ id: 'a', title: 'Push', start_time: '2026-03-02T11:00:00+00:00', end_time: '2026-03-02T12:00:00+00:00', exercises: [{ title: 'Bench Press (Barbell)', sets: [{ type: 'warmup', weight_kg: 40, reps: 10 }, { type: 'normal', weight_kg: 60, reps: 8, rpe: 8 }] }] }])
  expect(p.counts).toEqual({ workout: 1 }); const w = d(p); expect(new Date(w.start).toISOString()).toBe('2026-03-02T11:00:00.000Z'); expect(w.durationSec).toBe(3600); expect(w.exercises[0].sets).toMatchObject([{ type: 'warmup', kg: 40 }, { kg: 60, rir: 2 }]); valid(p)
})
test('an unknown table is read once its columns are named', () => {
  const t = 'Datum;Produkt;Wieviel;kalorienwert\n02.03.2026;Brot;60;150'; expect(() => readAny('x.csv', t)).toThrow(); const c = columnsOf(t)!; expect(c.guess.date).toBe('datum')
  const p = readMapped(t, { date: 'datum', name: 'produkt', grams: 'wieviel', energy: 'kalorienwert' }); expect(d(p)).toMatchObject({ date: '2026-03-02', name: 'Brot', grams: 60, nutrients: { energy: 150 } }); valid(p)
})

const rec = (type: string, start: string, end: string, value: string, unit = '', source = 'Watch') => `<Record type="HK${type}" sourceName="${source}" device="&lt;&lt;HKDevice: 0x1>, name:Watch" ${unit ? `unit="${unit}" ` : ''}creationDate="${end} +0100" startDate="${start} +0100" endDate="${end} +0100" value="${value}"/>\n`
const q = 'QuantityTypeIdentifier', sl = (a: string, b: string, k: string, src = 'Watch') => rec('CategoryTypeIdentifierSleepAnalysis', a, b, `HKCategoryValueSleepAnalysis${k}`, '', src)
const XML = `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE HealthData [\n<!ELEMENT HealthData (ExportDate)>\n]>\n<HealthData locale="fr_FR">\n <ExportDate value="2026-03-04 10:00:00 +0100"/>\n${rec(`${q}StepCount`, '2026-03-02 09:00:00', '2026-03-02 09:10:00', '4000', 'count', 'iPhone')}${rec(`${q}StepCount`, '2026-03-02 09:00:00', '2026-03-02 09:10:00', '4200', 'count')}${rec(`${q}StepCount`, '2026-03-02 15:00:00', '2026-03-02 15:10:00', '3000', 'count')}${rec(`${q}DistanceWalkingRunning`, '2026-03-02 09:00:00', '2026-03-02 09:10:00', '3.2', 'km')}${rec(`${q}HeartRate`, '2026-03-02 09:00:00', '2026-03-02 09:00:00', '60', 'count/min')}${rec(`${q}HeartRate`, '2026-03-02 10:00:00', '2026-03-02 10:00:00', '120', 'count/min')}${rec(`${q}RestingHeartRate`, '2026-03-02 09:00:00', '2026-03-02 09:00:00', '52', 'count/min')}${rec(`${q}BodyMass`, '2026-03-02 07:00:00', '2026-03-02 07:00:00', '198.4', 'lb')}${rec(`${q}BodyFatPercentage`, '2026-03-02 07:00:00', '2026-03-02 07:00:00', '0.182', '%')}
${sl('2026-03-01 23:30:00', '2026-03-02 07:00:00', 'InBed', 'iPhone')}${sl('2026-03-01 23:45:00', '2026-03-02 02:00:00', 'AsleepCore')}${sl('2026-03-02 02:00:00', '2026-03-02 03:00:00', 'AsleepDeep')}${sl('2026-03-02 03:00:00', '2026-03-02 03:10:00', 'Awake')}${sl('2026-03-02 03:10:00', '2026-03-02 06:40:00', 'AsleepREM')}
<Record type="HK${q}DietaryEnergyConsumed" sourceName="Carnet &amp; Co" unit="kcal" startDate="2026-03-02 12:30:00 +0100" endDate="2026-03-02 12:30:00 +0100" value="520"><MetadataEntry key="HKFoodType" value="Pâtes &gt; sauce"/></Record><Record type="HK${q}DietaryProtein" sourceName="Carnet &amp; Co" unit="g" startDate="2026-03-02 12:30:00 +0100" endDate="2026-03-02 12:30:00 +0100" value="22"><MetadataEntry key="HKFoodType" value="Pâtes &gt; sauce"/></Record>
<Workout workoutActivityType="HKWorkoutActivityTypeRunning" duration="30" durationUnit="min" sourceName="Watch" startDate="2026-03-02 18:00:00 +0100" endDate="2026-03-02 18:30:00 +0100"><WorkoutEvent type="x"/></Workout>\n</HealthData>`
const stream = (t: string, n: number) => { const b = new TextEncoder().encode(t); let i = 0; return new ReadableStream<Uint8Array>({ pull(c) { if (i >= b.length) c.close(); else c.enqueue(b.slice(i, i += n)) } }) }
test('Apple Health, whatever the size of the pieces', async () => {
  const p = await readApple(stream(XML, 1e6)); for (const n of [1, 7, 333]) expect(await readApple(stream(XML, n))).toEqual(p)
  expect(p.counts).toEqual({ health: 1, weight: 1, measurement: 1, diary: 1 }); valid(p); const h = d(p); expect(p.records[0]!.id).toBe('2026-03-02')
  expect(h).toMatchObject({ steps: 7200, distanceM: 3200, restingHr: 52, heart: { min: 60, avg: 90, max: 120 } }); expect(h.sleep).toHaveLength(1); expect(h.sleep[0]).toMatchObject({ asleepMin: 405, stages: { light: 135, deep: 60, rem: 210, awake: 10 }, start: '2026-03-01T22:45:00.000Z', end: '2026-03-02T05:40:00.000Z' }); expect(h.activities[0]).toMatchObject({ title: 'Course à pied', start: '2026-03-02T17:00:00.000Z' })
  expect(p.records.find(r => r.kind === 'weight')!.data).toMatchObject({ kg: 89.99, date: '2026-03-02' }); expect(p.records.find(r => r.kind === 'diary')!.data).toMatchObject({ name: 'Pâtes > sauce', slot: 'lunch', nutrients: { energy: 520, protein: 22 } })
  await expect(readApple(stream('<html><body>no</body></html>', 9))).rejects.toThrow('unknown')
})
/** Smallest possible zip, by hand. */
function zip(files: [string, string, boolean][]) {
  const parts: Buffer[] = [], dir: Buffer[] = []; let at = 0
  for (const [name, text, packed] of files) { const raw = Buffer.from(text), data = packed ? deflateRawSync(raw) : raw, n = Buffer.from(name), h = Buffer.alloc(30), c = Buffer.alloc(46); h.writeUInt32LE(0x04034b50); h.writeUInt16LE(packed ? 8 : 0, 8); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(n.length, 26); c.writeUInt32LE(0x02014b50); c.writeUInt16LE(packed ? 8 : 0, 10); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(at, 42); parts.push(h, n, data); dir.push(c, n); at += 30 + n.length + data.length }
  const d = Buffer.concat(dir), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(d.length, 12); e.writeUInt32LE(at, 16); return new Blob([Buffer.concat([...parts, d, e])])
}
test('zip files are opened in place', async () => {
  const l = (await zipEntries(zip([['apple_health_export/', '', false], ['apple_health_export/export.xml', XML, true], ['note.txt', 'salut', false]])))!; expect(l.map(x => x.name)).toEqual(['apple_health_export/export.xml', 'note.txt'])
  expect((await readApple(await l[0]!.stream())).counts.health).toBe(1); expect(await new Response(await l[1]!.stream()).text()).toBe('salut'); expect(await zipEntries(new Blob(['Date,Weight']))).toBeNull()
})
test('writing, finding what is already there, and taking it back', async () => {
  const db = new Map<string, Rec>(), get: any = (k: Kind, id: string) => db.get(`${k}/${id}`)?.data, list: any = (k: Kind) => [...db.values()].filter(r => r.kind === k), run = (w: { kind: Kind, id: string, data?: unknown }[]) => w.forEach(x => x.data === undefined ? db.delete(`${x.kind}/${x.id}`) : db.set(`${x.kind}/${x.id}`, { kind: x.kind, id: x.id, updatedAt: 1, data: KINDS[x.kind].parse(x.data) } as Rec))
  run([{ kind: 'health', id: '2026-03-02', data: { steps: 9000 } }, { kind: 'weight', id: 'mine', data: { date: '2026-03-02', kg: 90 } }]); const before = JSON.stringify([...db])
  const p = await readApple(stream(XML, 999)); expect([...known(p.records, get, list)]).toEqual([`weight/${p.records.find(r => r.kind === 'weight')!.id}`]); expect(p.records.map(dateOf)).toEqual(p.records.map(() => '2026-03-02'))
  const w = importWrites(p.records, p.from, get); expect(w).toMatchObject({ bad: 0, written: 4 }); run(w.writes); expect(get('health', '2026-03-02')).toMatchObject({ steps: 9000, restingHr: 52 })
  expect(importWrites(p.records, p.from, get).writes).toEqual([])
  expect(importWrites([{ kind: 'weight', id: 'mine', data: { date: '2026-03-02', kg: 88 } }], 'openLife', get, undefined, true).writes[0]).toEqual({ kind: 'weight', id: 'mine', data: { date: '2026-03-02', kg: 88 } })
  const log = list('importLog') as Rec<'importLog'>[]; run(undoImport(log, log[0]!.data.batch, get)); expect(JSON.stringify([...db])).toBe(before)
})
