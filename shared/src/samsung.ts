// The folder Samsung Health makes with "Download personal data": one CSV per kind of thing, and small JSON files beside them.
import { csvRows, hash, num, type Imported } from './import.ts'
import { countOf, type Review } from './import-more.ts'
import { hollowDay, type HealthDay } from './schema.ts'

type Row = Record<string, string>
/** Samsung's published exercise codes, to the ones Health Connect uses and the rest of the app understands. */
const SPORT: Record<number, number> = {
  1001: 79, 1002: 56, 2001: 4, 2003: 14, 3001: 32, 4001: 38, 4002: 55, 4003: 5, 4004: 64, 4005: 35, 4006: 28, 5001: 78, 5002: 78, 6001: 66, 6002: 76, 6003: 2, 6004: 75, 6005: 50,
  7001: 44, 7002: 11, 7003: 44, 8001: 16, 8002: 16, 8003: 16, 9001: 48, 9002: 83, 10001: 71, 10007: 36, 11001: 60, 11007: 8, 11009: 60, 12001: 10, 13001: 37, 13002: 51, 13003: 37, 13004: 8,
  14001: 73, 14004: 58, 14005: 59, 14010: 53, 14011: 72, 14012: 58, 15001: 69, 15002: 81, 15003: 9, 15004: 54, 15005: 57, 15006: 25, 16001: 61, 16002: 61, 16004: 39, 16006: 38, 16007: 62, 16008: 61, 16009: 63,
}
const STAGE: Record<string, 'awake' | 'light' | 'deep' | 'rem'> = { 40001: 'awake', 40002: 'light', 40003: 'deep', 40004: 'rem' }
const kindOf = (name: string) => /(?:^|\/)com\.samsung\.s?health\.([a-z_.]+?)\.\d{8,}\.csv$/i.exec(name)?.[1] ?? null
export const HRV_FILE = /\/com\.samsung\.health\.hrv\/.*\.json$/i
const WANTED = new Set(['step_daily_trend', 'tracker.pedometer_day_summary', 'activity.day_summary', 'calories_burned.details', 'sleep', 'sleep_stage', 'tracker.heart_rate', 'exercise', 'weight'])
/** Files of the folder worth opening; the thousands of others stay closed. */
export const samsungFile = (name: string) => HRV_FILE.test(name) || WANTED.has(kindOf(name) ?? '')
/** First line: the name of the table. Second: the columns, some with the table's name in front. Lines end with a comma too many. */
export function samsungTable(text: string): { kind: string, rows: Row[] } | null {
  const m = /^﻿?com\.samsung\.s?health\.([a-z_.]+),/i.exec(text); if (!m) return null
  const [, head = [], ...rows] = csvRows(text), cols = head.map(h => h.trim().replace(/^com\.samsung\.s?health\..*\./, ''))
  return { kind: m[1]!, rows: rows.filter(r => r.length > 1).map(r => Object.fromEntries(cols.map((c, i) => [c, (r[i] ?? '').trim()]))) }
}
/** Times are written in UTC, or as milliseconds by older versions; the offset says which day it was for the person. */
const ms = (s: string | undefined) => !s ? NaN : /^\d{11,}$/.test(s) ? +s : Date.parse(`${s.slice(0, 10)}T${s.slice(11)}Z`)
const iso = (t: number) => new Date(t).toISOString()
const dayOf = (t: number, offset: string | undefined) => { const m = /([+-])(\d\d):?(\d\d)/.exec(offset ?? ''); return iso(t + (m ? (m[1] === '-' ? -1 : 1) * (+m[2]! * 60 + +m[3]!) * 60000 : 0)).slice(0, 10) }
const DAY = /^\d{4}-\d\d-\d\d$/, dayTime = (s: string | undefined) => { const t = ms(s); return Number.isFinite(t) ? iso(t).slice(0, 10) : '' }
const within = (v: number | undefined, lo: number, hi: number): v is number => v != null && v >= lo && v <= hi

export function readSamsung(files: { name: string, text: string }[]): Review {
  const tables = new Map<string, Row[]>(), hrv = new Map<string, number[]>()
  for (const f of files) { const t = HRV_FILE.test(f.name) ? null : samsungTable(f.text); if (t) tables.set(t.kind, [...tables.get(t.kind) ?? [], ...t.rows]) }
  if (!tables.size) throw new Error('unknown')
  const rows = (k: string) => tables.get(k) ?? [], days = new Map<string, HealthDay>(), day = (d: string) => { let x = days.get(d); if (!x) days.set(d, x = {}); return x }, records: Imported[] = []
  const top = (d: string, k: 'steps' | 'distanceM' | 'activeKcal', v: number | undefined, max: number) => { const n = Math.round(v ?? 0); if (DAY.test(d) && n > 0 && n <= max) { const x = day(d); x[k] = Math.max(x[k] ?? 0, n) } }
  // The same day exists once per device and once for all of them together, which is the largest: never a sum.
  for (const [k, n] of [['step_daily_trend', 'count'], ['tracker.pedometer_day_summary', 'step_count'], ['activity.day_summary', 'step_count']] as const) for (const r of rows(k)) { const d = dayTime(r.day_time); top(d, 'steps', num(r[n]), 300000); top(d, 'distanceM', num(r.distance), 1e6); top(d, 'activeKcal', num(r.calorie), 20000) }
  for (const r of rows('calories_burned.details')) { const d = dayTime(r.day_time), rest = num(r.rest_calorie) ?? 0, act = num(r.active_calorie) ?? 0; top(d, 'activeKcal', act, 20000); if (DAY.test(d) && rest > 500 && days.has(d)) day(d).totalKcal = Math.max(day(d).totalKcal ?? 0, Math.round(rest + act)) }

  const stages = new Map<string, Partial<Record<'awake' | 'light' | 'deep' | 'rem', number>>>()
  for (const r of rows('sleep_stage')) { const s = STAGE[r.stage ?? ''], min = (ms(r.end_time) - ms(r.start_time)) / 60000; if (!s || !(min > 0 && min < 1440)) continue; const x = stages.get(r.sleep_id ?? '') ?? {}; x[s] = (x[s] ?? 0) + min; stages.set(r.sleep_id ?? '', x) }
  for (const r of rows('sleep')) {
    const from = ms(r.start_time), to = ms(r.end_time), min = Math.round((to - from) / 60000); if (!(min > 0 && min < 2880)) continue
    const st = stages.get(r.datauuid ?? ''), d = dayOf(to, r.time_offset), x = day(d); if ((x.sleep?.length ?? 0) >= 12) continue
    const parts = Object.fromEntries(Object.entries(st ?? {}).map(([k, v]) => [k, Math.round(v)]))
    ;(x.sleep ??= []).push({ id: `samsung-${r.datauuid || hash(`${from}`)}`.slice(0, 120), start: iso(from), end: iso(to), inBedMin: min, ...(st ? { asleepMin: Math.round((st.light ?? 0) + (st.deep ?? 0) + (st.rem ?? 0)), stages: parts } : {}), source: 'Samsung Health' })
  }
  const beats = new Map<string, { lo: number, hi: number, sum: number, n: number }>()
  for (const r of rows('tracker.heart_rate')) {
    const t = ms(r.start_time), v = num(r.heart_rate); if (!Number.isFinite(t) || !within(v, 25, 240)) continue
    const lo = num(r.min), hi = num(r.max), d = dayOf(t, r.time_offset), x = beats.get(d) ?? { lo: 999, hi: 0, sum: 0, n: 0 }
    x.lo = Math.min(x.lo, within(lo, 25, 240) ? lo : v); x.hi = Math.max(x.hi, within(hi, 25, 240) ? hi : v); x.sum += v; x.n++; beats.set(d, x)
  }
  for (const [d, x] of beats) day(d).heart = { min: Math.round(x.lo), avg: Math.round(x.sum / x.n), max: Math.round(x.hi) }
  // Readings of the night, five minutes each. The offset is not in these small files: the hour decides nothing but the day.
  for (const f of files) if (HRV_FILE.test(f.name)) try { for (const x of JSON.parse(f.text) as { end_time?: number, rmssd?: number }[]) if (within(x.rmssd, 1, 300) && x.end_time) { const d = iso(x.end_time).slice(0, 10); hrv.set(d, [...hrv.get(d) ?? [], x.rmssd]) } } catch { /* one damaged file does not stop the rest */ }
  for (const [d, l] of hrv) day(d).hrvMs = Math.round(l.reduce((a, b) => a + b, 0) / l.length * 10) / 10

  for (const r of rows('exercise')) {
    const from = ms(r.start_time), to = ms(r.end_time), code = +(r.exercise_type ?? 0); if (!(to > from && to - from < 864e5)) continue
    const x = day(dayOf(from, r.time_offset)); if ((x.activities?.length ?? 0) >= 60) continue
    ;(x.activities ??= []).push({ id: `samsung-${r.datauuid || hash(`${from}`)}`.slice(0, 120), start: iso(from), end: iso(to), type: SPORT[code] ?? (code > 10001 && code < 10028 ? 13 : 0), ...(r.title ? { title: r.title.slice(0, 200) } : {}), source: (r.pkg_name || 'Samsung Health').slice(0, 120) })
  }
  for (const [d, h] of [...days].sort(([a], [b]) => a < b ? -1 : 1)) if (!hollowDay(h)) records.push({ kind: 'health', id: d, data: h })
  for (const r of rows('weight')) {
    const t = ms(r.start_time), kg = num(r.weight), fat = num(r.body_fat); if (!Number.isFinite(t)) continue
    const date = dayOf(t, r.time_offset), id = hash(`samsung|${r.datauuid || t}`)
    if (within(kg, 20, 500)) records.push({ kind: 'weight', id: `imp-${id}`, data: { date, kg: Math.round(kg * 100) / 100, time: iso(t), source: 'Samsung Health' } })
    if (within(fat, 2, 80)) records.push({ kind: 'measurement', id: `imp-f${id}`, data: { date, values: { bodyFat: Math.round(fat * 10) / 10 } } })
  }
  if (!records.length) throw new Error('unknown')
  return { from: 'Samsung Health', records, counts: countOf(records), skipped: 0, unknownExercises: [], doubt: [], monthFirst: false, unit: 'kg' }
}
