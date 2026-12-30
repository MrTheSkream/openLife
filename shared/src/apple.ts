// Apple Health's export.xml, read piece by piece. Millions of lines go in, one summary per day comes out.
import { hash, type Imported } from './import.ts'
import { countOf, type Review } from './import-more.ts'
import type { HealthDay, Nutrients } from './schema.ts'

const Q = 'HKQuantityTypeIdentifier', lb = 0.45359237
const DAILY: Record<string, 'steps' | 'distance' | 'active' | 'basal'> = { [`${Q}StepCount`]: 'steps', [`${Q}DistanceWalkingRunning`]: 'distance', [`${Q}ActiveEnergyBurned`]: 'active', [`${Q}BasalEnergyBurned`]: 'basal' }
const FOOD: Record<string, [keyof Nutrients, number]> = { DietaryEnergyConsumed: ['energy', 1], DietaryProtein: ['protein', 1], DietaryCarbohydrates: ['carbs', 1], DietaryFatTotal: ['fat', 1], DietaryFiber: ['fiber', 1], DietarySugar: ['sugar', 1], DietaryFatSaturated: ['satFat', 1], DietarySodium: ['salt', 2.5], DietaryCaffeine: ['caffeineMg', 1000] }
const STAGE: Record<string, 'deep' | 'rem' | 'light' | 'asleep' | 'awake' | 'inBed'> = { AsleepDeep: 'deep', AsleepREM: 'rem', AsleepCore: 'light', Asleep: 'asleep', AsleepUnspecified: 'asleep', Awake: 'awake', InBed: 'inBed' }
const SPORT: Record<string, [string, string]> = { Running: ['Course à pied', 'Running'], Walking: ['Marche', 'Walking'], Cycling: ['Vélo', 'Cycling'], Swimming: ['Natation', 'Swimming'], Hiking: ['Randonnée', 'Hiking'], Yoga: ['Yoga', 'Yoga'], TraditionalStrengthTraining: ['Musculation', 'Strength training'], FunctionalStrengthTraining: ['Renforcement', 'Functional training'], HighIntensityIntervalTraining: ['HIIT', 'HIIT'], Rowing: ['Rameur', 'Rowing'], Elliptical: ['Elliptique', 'Elliptical'], CoreTraining: ['Gainage', 'Core training'], Pilates: ['Pilates', 'Pilates'], Soccer: ['Football', 'Football'], Tennis: ['Tennis', 'Tennis'], Basketball: ['Basket', 'Basketball'], StairClimbing: ['Escaliers', 'Stairs'], Dance: ['Danse', 'Dance'], SocialDance: ['Danse', 'Dance'], CardioDance: ['Danse', 'Dance'], MartialArts: ['Arts martiaux', 'Martial arts'], Climbing: ['Escalade', 'Climbing'], CrossTraining: ['Cross-training', 'Cross-training'], DownhillSkiing: ['Ski', 'Skiing'], Badminton: ['Badminton', 'Badminton'] }
const unescape = (s: string) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, '\'').replace(/&amp;/g, '&')
/** "2026-12-30 08:12:34 +0100": the day is the one on the person's own clock. */
const ms = (s: string) => Date.parse(`${s.slice(0, 10)}T${s.slice(11, 19)}${s.slice(20, 23)}:${s.slice(23, 25)}`)
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v)), r1 = (n: number) => Math.round(n * 10) / 10
type Seg = { from: number, to: number, day: string, kind: string }
type Day = { sums: Record<string, Map<string, number>>, hr?: { lo: number, hi: number, sum: number, n: number }, rest?: number, hrv?: { sum: number, n: number }, acts: NonNullable<HealthDay['activities']> }
type Meal = { date: string, at: string, source: string, name: string, n: Nutrients }

export class AppleHealth {
  private buf = ''; private days = new Map<string, Day>(); private sleep = new Map<string, Seg[]>(); private weights: Imported[] = []; private fat: Imported[] = []; private water: Imported[] = []; private meals = new Map<string, Meal>(); private pending: { m: Meal } | null = null
  /** Lines understood, to show that something is happening. */
  read = 0; private lang: 'fr' | 'en'; seen = false
  constructor(lang: 'fr' | 'en' = 'fr') { this.lang = lang }
  private day(d: string) { let x = this.days.get(d); if (!x) this.days.set(d, x = { sums: {}, acts: [] }); return x }
  push(chunk: string) {
    this.buf += chunk; const b = this.buf; let p = 0
    for (;;) {
      const at = b.indexOf('<', p); if (at < 0) { p = b.length; break }
      // An attribute may hold a ">": the tag ends at the first one outside quotes.
      let end = b.indexOf('>', at), from = at, quotes = 0
      while (end >= 0) { for (let i = b.indexOf('"', from); i >= 0 && i < end; i = b.indexOf('"', i + 1)) quotes++; if (quotes % 2 === 0) break; from = end; end = b.indexOf('>', end + 1) }
      if (end < 0) { p = at; break }
      if (b.startsWith('<Record ', at)) this.record(b.slice(at, end)); else if (b.startsWith('<Workout ', at)) this.workout(b.slice(at, end)); else if (this.pending && b.startsWith('<MetadataEntry ', at)) this.meta(b.slice(at, end)); else if (b.startsWith('<HealthData', at)) this.seen = true
      p = end + 1
    }
    this.buf = b.slice(p); if (this.buf.length > 5e6) throw new Error('unknown')
  }
  private attr(t: string, k: string) { const at = t.indexOf(` ${k}="`); if (at < 0) return ''; const s = at + k.length + 3; return t.slice(s, t.indexOf('"', s)) }
  private flush() { const m = this.pending?.m; this.pending = null; if (!m) return; const key = `${m.at}|${m.source}|${m.name}`, old = this.meals.get(key); if (old) Object.assign(old.n, m.n); else this.meals.set(key, m) }
  private meta(t: string) { if (this.pending && this.attr(t, 'key') === 'HKFoodType') this.pending.m.name = unescape(this.attr(t, 'value')).slice(0, 200) }
  private record(t: string) {
    this.flush()
    const type = this.attr(t, 'type'), start = this.attr(t, 'startDate'), d = start.slice(0, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return
    this.read++
    if (type === 'HKCategoryTypeIdentifierSleepAnalysis') {
      const kind = STAGE[this.attr(t, 'value').replace('HKCategoryValueSleepAnalysis', '')], endS = this.attr(t, 'endDate'), from = ms(start), to = ms(endS); if (!kind || !(to > from) || to - from > 172800000) return
      const src = unescape(this.attr(t, 'sourceName')).slice(0, 120), l = this.sleep.get(src), s = { from, to, day: endS.slice(0, 10), kind }; if (l) l.push(s); else this.sleep.set(src, [s]); return
    }
    if (!type.startsWith(Q)) return
    const v = parseFloat(this.attr(t, 'value')), unit = this.attr(t, 'unit'); if (!Number.isFinite(v) || v < 0) return
    const daily = DAILY[type]
    if (daily) { const x = daily === 'distance' ? v * (unit === 'km' ? 1000 : unit === 'mi' ? 1609.344 : 1) : daily === 'steps' ? v : unit === 'kJ' ? v / 4.184 : v, m = this.day(d).sums[daily] ??= new Map(), s = this.attr(t, 'sourceName'); m.set(s, (m.get(s) ?? 0) + x); return }
    const k = type.slice(Q.length)
    if (k === 'HeartRate') { if (v < 25 || v > 250) return; const x = this.day(d), h = x.hr ??= { lo: v, hi: v, sum: 0, n: 0 }; h.lo = Math.min(h.lo, v); h.hi = Math.max(h.hi, v); h.sum += v; h.n++ }
    else if (k === 'RestingHeartRate') { if (v >= 20 && v <= 180) this.day(d).rest = Math.round(v) }
    else if (k === 'HeartRateVariabilitySDNN') { const h = this.day(d).hrv ??= { sum: 0, n: 0 }; h.sum += v; h.n++ }
    else if (k === 'BodyMass') { const kg = v * (unit === 'lb' ? lb : unit === 'st' ? 6.35029318 : unit === 'g' ? 0.001 : 1); if (kg >= 20 && kg <= 500) this.weights.push({ kind: 'weight', id: `imp-${hash(`apple|${start}|${v}`)}`, data: { date: d, kg: Math.round(kg * 100) / 100, time: new Date(ms(start)).toISOString(), source: unescape(this.attr(t, 'sourceName')).slice(0, 80) || 'Apple' } }) }
    else if (k === 'BodyFatPercentage') { const pct = r1(v <= 1 ? v * 100 : v); if (pct > 1 && pct < 80) this.fat.push({ kind: 'measurement', id: `imp-${hash(`apple-fat|${start}|${v}`)}`, data: { date: d, values: { bodyFat: pct } } }) }
    else if (k === 'DietaryWater') { const ml = Math.round(v * (unit === 'L' ? 1000 : unit.startsWith('fl_oz') ? 29.5735 : 1)); if (ml >= 1 && ml <= 10000) this.water.push({ kind: 'water', id: `imp-${hash(`apple-water|${start}|${v}|${this.attr(t, 'sourceName')}`)}`, data: { date: d, ml, time: new Date(ms(start)).toISOString() } }) }
    else { const f = FOOD[k]; if (!f) return; const g = f[0] === 'energy' ? unit === 'kJ' ? v / 4.184 : v : f[0] === 'salt' ? (unit === 'mg' ? v / 1000 : v) * f[1] : f[0] === 'caffeineMg' ? unit === 'mg' ? v : v * 1000 : unit === 'mg' ? v / 1000 : v; this.pending = { m: { date: d, at: start, source: unescape(this.attr(t, 'sourceName')), name: '', n: { [f[0]]: Math.round(g * 100) / 100 } } } }
  }
  private workout(t: string) {
    this.flush(); const start = this.attr(t, 'startDate'), end = this.attr(t, 'endDate'), d = start.slice(0, 10), from = ms(start), to = ms(end); if (!(to > from)) return
    this.read++; const k = this.attr(t, 'workoutActivityType').replace('HKWorkoutActivityType', ''), l = this.day(d).acts
    if (l.length < 60) l.push({ id: `apple-${from}`, start: new Date(from).toISOString(), end: new Date(to).toISOString(), type: 0, title: SPORT[k]?.[this.lang === 'fr' ? 0 : 1] ?? (k.replace(/([a-z])([A-Z])/g, '$1 $2').slice(0, 100) || 'Sport'), source: unescape(this.attr(t, 'sourceName')).slice(0, 120) })
  }
  /** Nights of one source: pieces less than two hours apart belong together, filed on the day of waking up. */
  private nights() {
    const best = new Map<string, { score: number, s: NonNullable<HealthDay['sleep']>[number][] }>()
    for (const [source, segs] of this.sleep) {
      const out = new Map<string, { score: number, s: NonNullable<HealthDay['sleep']>[number][] }>(); segs.sort((a, b) => a.from - b.from); let cur: Seg[] = [], end = 0
      const close = () => {
        if (!cur.length) return
        const min = (k: string) => { let at = 0, sum = 0; for (const s of cur) if (s.kind === k) { const from = Math.max(at, s.from); if (s.to > from) { sum += s.to - from; at = s.to } } return Math.round(sum / 60000) }
        const st = Object.fromEntries((['deep', 'rem', 'light', 'asleep', 'awake'] as const).map(k => [k, min(k)]).filter(([, v]) => v)) as Record<string, number>, asleep = (st.deep ?? 0) + (st.rem ?? 0) + (st.light ?? 0) + (st.asleep ?? 0), inBed = min('inBed'), day = cur.reduce((a, s) => s.to > a.to ? s : a).day, start = cur[0]!.from
        const x = { id: `apple-${start}`, start: new Date(start).toISOString(), end: new Date(end).toISOString(), ...(asleep ? { asleepMin: clamp(asleep, 0, 2880), stages: st } : {}), ...(inBed || !asleep ? { inBedMin: clamp(inBed || Math.round((end - start) / 60000), 0, 2880) } : {}), source: source || 'Apple' }, o = out.get(day) ?? { score: 0, s: [] }
        o.s.push(x); o.score += asleep + (st.deep || st.rem ? 100000 : 0); out.set(day, o); cur = []
      }
      for (const s of segs) { if (cur.length && s.from - end > 7200000) close(); if (!cur.length) end = s.to; cur.push(s); end = Math.max(end, s.to) } close()
      for (const [d, o] of out) if (o.score > (best.get(d)?.score ?? -1)) best.set(d, o)
    }
    return best
  }
  done(): Review {
    this.flush(); if (!this.seen && !this.read) throw new Error('unknown')
    const nights = this.nights(), records: Imported[] = []
    for (const date of [...new Set([...this.days.keys(), ...nights.keys()])].sort()) {
      const x = this.days.get(date), h: HealthDay = {}, night = nights.get(date)
      if (x) {
        // The phone and the watch both count the same steps: the fuller of the two is kept, never their sum.
        const top = (k: string) => Math.max(0, ...(x.sums[k]?.values() ?? [])), steps = Math.round(top('steps')), dist = Math.round(top('distance')), act = Math.round(top('active')), basal = Math.round(top('basal'))
        if (steps) h.steps = clamp(steps, 0, 300000); if (dist) h.distanceM = clamp(dist, 0, 1e6); if (act) h.activeKcal = clamp(act, 0, 20000); if (basal > 800) h.totalKcal = clamp(basal + act, 0, 30000)
        if (x.hr) h.heart = { min: Math.round(x.hr.lo), avg: Math.round(x.hr.sum / x.hr.n), max: Math.round(x.hr.hi) }
        if (x.rest) h.restingHr = x.rest; if (x.hrv) h.hrvMs = clamp(r1(x.hrv.sum / x.hrv.n), 0, 500); if (x.acts.length) h.activities = x.acts
      }
      if (night) h.sleep = night.s.slice(0, 12)
      if (Object.keys(h).length) records.push({ kind: 'health', id: date, data: h })
    }
    const seen = new Set<string>(), once = (l: Imported[]) => l.filter(r => !seen.has(r.id) && !!seen.add(r.id))
    const meals = [...this.meals.values()].filter(m => m.n.energy != null && m.n.energy < 20000).map((m): Imported => { const h = +m.at.slice(11, 13); return { kind: 'diary', id: `imp-${hash(`apple-food|${m.at}|${m.source}|${m.name}`)}`, data: { date: m.date, slot: h < 11 ? 'breakfast' : h < 15 ? 'lunch' : h < 18 ? 'snacks' : 'dinner', name: m.name || m.source.slice(0, 200) || 'Apple', nutrients: m.n, time: new Date(ms(m.at)).toISOString() } } })
    const all = [...records, ...once(this.weights), ...once(this.fat), ...once(this.water), ...once(meals)]
    return { from: this.lang === 'fr' ? 'Apple Santé' : 'Apple Health', records: all, counts: countOf(all), skipped: 0, unknownExercises: [], doubt: [], monthFirst: false, unit: 'kg' }
  }
}
export async function readApple(stream: ReadableStream<Uint8Array>, o: { lang?: 'fr' | 'en', onBytes?: (n: number) => void } = {}): Promise<Review> {
  const a = new AppleHealth(o.lang), r = stream.getReader(), d = new TextDecoder(); let n = 0
  for (;;) { const { done, value } = await r.read(); if (done) break; a.push(d.decode(value, { stream: true })); o.onBytes?.(n += value.byteLength) }
  a.push(d.decode()); return a.done()
}
