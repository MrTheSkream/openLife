import { addDays, isoIn, range } from '@openlife/shared/dates.ts'
import { exerciseById } from '@openlife/shared/exercises.ts'
import * as S from '@openlife/shared/schema.ts'
import { plannedFor, setsOf, volumeOf } from '@openlife/shared/training.ts'
import { toShown, unitName, unitsOf } from '@openlife/shared/units.ts'
import { bodied } from './body.ts'
import type { Store } from './store.ts'
import { localeOf, say } from './text.ts'

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
/** Lines of at most 75 bytes, never cut inside a letter. */
export function fold(line: string): string {
  const out: string[] = []; let cur = '', n = 0
  for (const ch of line) { const b = Buffer.byteLength(ch); if (n + b > (out.length ? 74 : 75)) { out.push(cur); cur = ''; n = 0 } cur += ch; n += b }
  return [...out, cur].join('\r\n ')
}
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), day = (iso: string) => iso.replace(/-/g, '')
/** A year of workouts done and two months of planned ones, for the calendar app of the person. */
export function calendar(store: Store, user: string, now = new Date()): string {
  const p = S.profile.parse(store.get(user, 'profile', 'me') ?? {}), today = isoIn(now, p.timeZone ?? 'UTC', p.dayStartH), plan = store.get(user, 'plan', 'me'), all = store.list(user, 'workout'), done = all.filter(w => !w.data.active), kg = bodied(store, user), u = unitsOf(p)
  const own = new Map(store.list(user, 'exercise').map(e => [e.id, e.data.name])), nameOf = (id: string, saved = '?') => { const e = exerciseById.get(id); return own.get(id) ?? (e ? say(p.lang, e.name, e.en) : saved) }
  const events: string[][] = []
  for (const w of done) {
    if (w.data.date < addDays(today, -365)) continue
    const vol = volumeOf(kg(w.data)), text = [`${setsOf(w.data)} ${say(p.lang, 'séries', 'sets')}${vol ? `, ${Math.round(toShown(u, 'kg', vol, 0)).toLocaleString(localeOf(p.lang))} ${unitName(u, 'kg')}` : ''}`, ...w.data.exercises.map(e => nameOf(e.exerciseId, e.name))].join('\n')
    const at = w.data.start ? new Date(w.data.start) : null, end = w.data.end ? new Date(w.data.end) : at && new Date(at.getTime() + (w.data.durationSec ?? 3600) * 1000)
    events.push([`UID:${w.id}@openlife`, ...(at && end && end >= at ? [`DTSTART:${stamp(at)}`, `DTEND:${stamp(end)}`] : [`DTSTART;VALUE=DATE:${day(w.data.date)}`, `DTEND;VALUE=DATE:${day(addDays(w.data.date, 1))}`]), `SUMMARY:${esc(w.data.name)}`, `DESCRIPTION:${esc(text)}`, `LAST-MODIFIED:${stamp(new Date(w.updatedAt))}`])
  }
  const past = done.map(w => w.data)
  for (const d of range(today, addDays(today, 60))) {
    const pl = plannedFor(plan, d, past)
    // In a rotation only the next workout is known; the day it falls on is up to the person.
    if (pl.from === 'rotation' && d !== today) continue
    for (const id of new Set(pl.ids)) {
      const r = store.get(user, 'routine', id); if (!r || past.some(w => w.date === d && w.routineId === id)) continue
      events.push([`UID:plan-${d}-${id}@openlife`, `DTSTART;VALUE=DATE:${day(d)}`, `DTEND;VALUE=DATE:${day(addDays(d, 1))}`, `SUMMARY:${esc(say(p.lang, '{0} (prévue)', '{0} (planned)', r.name))}`, `DESCRIPTION:${esc(r.items.map(i => nameOf(i.exerciseId)).join('\n'))}`, 'TRANSP:TRANSPARENT'])
    }
  }
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//openLife//openLife//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${esc(say(p.lang, 'Séances openLife', 'openLife workouts'))}`, 'REFRESH-INTERVAL;VALUE=DURATION:PT4H', 'X-PUBLISHED-TTL:PT4H',
    ...events.flatMap(e => ['BEGIN:VEVENT', `DTSTAMP:${stamp(now)}`, ...e, 'END:VEVENT']), 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n'
}
