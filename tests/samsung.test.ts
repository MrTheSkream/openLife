import { expect, test } from 'vitest'
import { readSamsung, samsungFile } from '@openlife/shared/samsung.ts'
import { KINDS } from '@openlife/shared/schema.ts'

// Invented numbers, in the shape of the real export: a title line, the columns, and one comma too many at the end of each line.
const D = 'samsunghealth_someone_20260301120000/', f = (k: string, head: string, ...rows: string[]) => ({ name: `${D}com.samsung.${k}.20260301120000.csv`, text: `com.samsung.${k},7014003,6\n${head}\n${rows.map(r => `${r},`).join('\n')}\n` }), S = 'com.samsung.health.sleep.', H = 'com.samsung.health.heart_rate.', E = 'com.samsung.health.exercise.'
const files = [
  f('shealth.step_daily_trend', 'source_type,count,distance,calorie,day_time', '-2,8000,6000.4,300.2,2026-02-28 00:00:00.000', '0,5000,3500,180,2026-02-28 00:00:00.000', '108,7000,5200,260,2026-02-28 00:00:00.000', '-2,0,0,0,2026-02-27 00:00:00.000', '-2,1200,900,40,1772323200000'),
  f('shealth.calories_burned.details', 'com.samsung.shealth.calories_burned.rest_calorie,com.samsung.shealth.calories_burned.active_calorie,com.samsung.shealth.calories_burned.day_time', '1800,310,2026-02-28 00:00:00.000', '1800,0,2026-02-27 00:00:00.000'),
  f('shealth.sleep', `sleep_score,${S}start_time,${S}time_offset,${S}end_time,${S}datauuid`, '80,2026-02-27 22:30:00.000,UTC+0100,2026-02-28 06:30:00.000,n1', '70,2026-02-28 21:00:00.000,UTC+0200,2026-02-28 22:30:00.000,n2'),
  f('health.sleep_stage', 'start_time,sleep_id,stage,end_time', '2026-02-27 22:30:00.000,n1,40002,2026-02-28 02:30:00.000', '2026-02-28 02:30:00.000,n1,40003,2026-02-28 04:00:00.000', '2026-02-28 04:00:00.000,n1,40004,2026-02-28 06:00:00.000', '2026-02-28 06:00:00.000,n1,40001,2026-02-28 06:30:00.000'),
  f('shealth.tracker.heart_rate', `source,${H}start_time,${H}max,${H}min,${H}time_offset,${H}heart_rate`, ',2026-02-28 08:00:00.000,120,60,UTC+0100,80', ',2026-02-28 09:00:00.000,,,UTC+0100,50', ',2026-02-28 09:00:00.000,,,UTC+0100,0'),
  f('shealth.exercise', `title,${E}start_time,${E}exercise_type,${E}time_offset,${E}pkg_name,${E}end_time,${E}datauuid`, ',2026-02-28 17:00:00.000,1002,UTC+0100,com.sec.android.app.shealth,2026-02-28 17:30:00.000,x1', '"Tour, long",2026-02-28 10:00:00.000,99999,UTC+0100,,2026-02-28 11:00:00.000,x2'),
  f('health.weight', 'start_time,weight,time_offset,body_fat,datauuid', '2026-02-28 23:30:00.000,82.46,UTC+0100,21.34,w1'),
  { name: `${D}jsons/com.samsung.health.hrv/1/1.binning_data.json`, text: JSON.stringify([{ end_time: Date.parse('2026-02-28T03:00:00Z'), rmssd: 40 }, { end_time: Date.parse('2026-02-28T03:05:00Z'), rmssd: 50.5 }]) },
  { name: `${D}jsons/com.samsung.health.hrv/2/2.binning_data.json`, text: '{broken' },
]
test('Samsung Health: a day once, nights with their stages, on the person’s own clock', () => {
  const r = readSamsung(files), day = (d: string) => r.records.find(x => x.kind === 'health' && x.id === d)?.data as any
  expect(r.records.every(x => KINDS[x.kind].safeParse(x.data).success)).toBe(true)
  // Phone, watch and both together: the last one, never a sum. A day without a step leaves nothing.
  expect(day('2026-02-28')).toMatchObject({ steps: 8000, distanceM: 6000, activeKcal: 310, totalKcal: 2110, heart: { min: 50, avg: 65, max: 120 }, hrvMs: 45.3 }); expect(day('2026-02-27')).toBeUndefined(); expect(day('2026-03-01').steps).toBe(1200)
  expect(day('2026-02-28').sleep).toEqual([{ id: 'samsung-n1', start: '2026-02-27T22:30:00.000Z', end: '2026-02-28T06:30:00.000Z', inBedMin: 480, asleepMin: 450, stages: { light: 240, deep: 90, rem: 120, awake: 30 }, source: 'Samsung Health' }])
  // Woken at half past midnight two hours east: that night is the next day's, and nothing is said about its stages.
  expect(day('2026-03-01').sleep[0]).toMatchObject({ inBedMin: 90 }); expect(day('2026-03-01').sleep[0].asleepMin).toBeUndefined()
  expect(day('2026-02-28').activities.map((a: any) => [a.type, a.title])).toEqual([[56, undefined], [0, 'Tour, long']])
  expect(r.records.filter(x => x.kind !== 'health').map(x => x.data)).toEqual([{ date: '2026-03-01', kg: 82.46, time: '2026-02-28T23:30:00.000Z', source: 'Samsung Health' }, { date: '2026-03-01', values: { bodyFat: 21.3 } }])
})
test('only the useful files of the folder are opened, and one alone is enough', () => {
  expect(files.every(x => samsungFile(x.name))).toBe(true); for (const n of ['com.samsung.shealth.badge.20260301120000.csv', 'jsons/com.samsung.health.ecg/1/1.json', 'com.samsung.shealth.sleep_combined.20260301120000.csv', 'strong.csv']) expect(samsungFile(D + n)).toBe(false)
  expect(readSamsung([files[0]!]).counts).toEqual({ health: 2 }); expect(() => readSamsung([{ name: 'x.csv', text: 'Date,Weight\n1,2' }])).toThrow('unknown')
})
