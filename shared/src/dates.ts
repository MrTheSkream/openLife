export const DAY = 86400000
const pad = (n: number) => String(n).padStart(2, '0')
/** Local calendar date, shifted when the person's day starts after midnight. */
export const isoOf = (d: Date, dayStartH = 0) => {
  const x = new Date(d.getTime() - dayStartH * 3600000)
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`
}
const utc = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10))
export const addDays = (iso: string, n: number) => new Date(utc(iso) + n * DAY).toISOString().slice(0, 10)
export const daysBetween = (a: string, b: string) => Math.round((utc(b) - utc(a)) / DAY)
export const weekdayOf = (iso: string) => new Date(utc(iso)).getUTCDay()
export const startOfWeek = (iso: string, weekStart: 0 | 1 = 1) => addDays(iso, -((weekdayOf(iso) - weekStart + 7) % 7))
export const range = (from: string, to: string) => {
  const out: string[] = []
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d)
  return out
}
/** Calendar date of an instant in a named time zone (the server does not live in the person's zone). */
export const isoIn = (at: Date, timeZone = 'UTC', dayStartH = 0) =>
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(at.getTime() - dayStartH * 3600000))
/** The instant of a clock time on a date in a named zone: "18:30" on a day in Paris. Null when it is no clock time. */
export function instantIn(date: string, clock: string, timeZone = 'UTC'): string | null {
  const m = /^([01]?\d|2[0-3])[:hH]([0-5]\d)(?::[0-5]\d)?$/.exec(clock.trim()); if (!m) return null
  const want = utc(date) + (+m[1]! * 60 + +m[2]!) * 60000, wall = (t: number) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(t)).map(x => [x.type, +x.value])); return Date.UTC(p.year!, p.month! - 1, p.day!, p.hour!, p.minute!) }
  // Twice, because the offset at the first guess can be the one from before a clock change.
  let t = want - (wall(want) - want); t += want - wall(t)
  return new Date(t).toISOString()
}
