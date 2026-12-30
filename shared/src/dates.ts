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
