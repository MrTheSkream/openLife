import { useState } from 'react'
import { addDays, daysBetween, isoOf } from '@openlife/shared/dates.ts'
import type { Point } from '@openlife/shared/nutrition.ts'
import { L, clock, fmt, hm, shortDay, timeOf, weekdayName } from '../lib/i18n.ts'
import { weekdayOf } from '@openlife/shared/dates.ts'

const W = 340
/** A line over time with optional dots and a goal. Tap to read a value. */
export function LineChart({ dots: dots0, line: line0, goal: goal0, show = (v: number) => v, color, unit, from, to, h = 160, digits = 1, label }: { dots: Point[], line?: Point[], goal?: number | undefined, show?: (v: number) => number, color: string, unit: string, from: string, to: string, h?: number, digits?: number, label: string }) {
  const conv = (l: Point[] | undefined) => l?.map(p => ({ ...p, kg: show(p.kg) })), dots = conv(dots0)!, line = conv(line0), goal = goal0 == null ? undefined : show(goal0)
  const [pick, setPick] = useState<number | null>(null), d = dots.filter(p => p.date >= from && p.date <= to), l = (line ?? []).filter(p => p.date >= from && p.date <= to)
  if (!d.length) return <p className="soft">{L('Pas encore de mesure sur cette période.', 'Nothing measured in this period yet.')}</p>
  const all = [...d, ...l].map(p => p.kg), near = goal != null && Math.abs(goal - all.at(-1)!) < (Math.max(...all) - Math.min(...all) + 4) ? [goal] : []
  let lo = Math.min(...all, ...near), hi = Math.max(...all, ...near); const pad = Math.max((hi - lo) * 0.12, digits ? 0.4 : 2); lo -= pad; hi += pad
  const span = Math.max(1, daysBetween(from, to)), x = (iso: string) => 4 + daysBetween(from, iso) / span * (W - 44), y = (v: number) => 8 + (hi - v) / (hi - lo) * (h - 30)
  const path = (ps: Point[]) => 'M' + ps.map(p => `${x(p.date).toFixed(1)} ${y(p.kg).toFixed(1)}`).join('L'), ticks = [hi - pad, (hi + lo) / 2, lo + pad], sel = pick != null ? d[pick] : null
  return <figure><svg className="ch" viewBox={`0 0 ${W} ${h}`} role="img" aria-label={`${label}. ${L('Dernière valeur', 'Latest')}: ${fmt(d.at(-1)!.kg, digits)} ${unit}`} onPointerDown={e => { const r = e.currentTarget.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W; setPick(d.reduce((b, p, i) => Math.abs(x(p.date) - px) < Math.abs(x(d[b]!.date) - px) ? i : b, 0)) }}>
    {ticks.map(v => <g key={v}><line x1="4" x2={W - 40} y1={y(v)} y2={y(v)} stroke="var(--line)" /><text x={W - 34} y={y(v) + 4}>{fmt(v, digits)}</text></g>)}
    {near.map(g => <g key="g"><line x1="4" x2={W - 40} y1={y(g)} y2={y(g)} stroke="var(--ok)" strokeWidth="1.5" strokeDasharray="5 4" /></g>)}
    {l.length > 1 ? <path d={path(l)} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" /> : d.length > 1 && !line && <path d={path(d)} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />}
    {d.map((p, i) => <circle key={p.date} cx={x(p.date)} cy={y(p.kg)} r={i === pick ? 5.5 : d.length > 90 ? 1.4 : 3} fill={i === pick ? color : line ? 'var(--card)' : color} stroke={color} strokeWidth="1.5" opacity={line && i !== pick ? 0.65 : 1} />)}
    <text x="4" y={h - 3}>{shortDay(from)}</text><text x={W - 40} y={h - 3} textAnchor="end">{shortDay(to)}</text>
  </svg><figcaption className="small soft" style={{ minHeight: '1.3rem' }}>{sel ? `${shortDay(sel.date)} : ${fmt(sel.kg, digits)} ${unit}` : ''}</figcaption></figure>
}
/** One bar per day, with a target line. */
export function DayBars({ days, target, color, show, h = 130, label }: { days: { date: string, v: number | null }[], target?: number | undefined, color: string, show: (v: number) => string, h?: number, label: string }) {
  const [pick, setPick] = useState<number | null>(null), max = Math.max(target ?? 0, ...days.map(d => d.v ?? 0), 1) * 1.08, w = W / days.length, y = (v: number) => (h - 20) * (1 - v / max), sel = pick != null ? days[pick] : null, week = days.length <= 14
  return <figure><svg className="ch" viewBox={`0 0 ${W} ${h}`} role="img" aria-label={label}>
    {days.map((d, i) => <g key={d.date} onClick={() => setPick(i)}><rect x={i * w} y="0" width={w} height={h} fill="transparent" />{d.v != null && d.v > 0 && <rect x={i * w + w * 0.16} y={y(d.v)} width={w * 0.68} height={Math.max(2, h - 20 - y(d.v))} rx={Math.min(5, w * 0.25)} fill={color} opacity={pick == null || pick === i ? 1 : 0.4} />}
      {(week || i % 7 === 0) && <text x={i * w + w / 2} y={h - 4} textAnchor="middle">{week ? weekdayName(weekdayOf(d.date), 'narrow') : +d.date.slice(8)}</text>}</g>)}
    {target ? <line x1="0" x2={W} y1={y(target)} y2={y(target)} stroke="var(--ink)" strokeDasharray="3 4" opacity=".55" /> : null}
  </svg><figcaption className="small soft" style={{ minHeight: '1.3rem' }}>{sel ? `${shortDay(sel.date)} : ${sel.v != null ? show(sel.v) : '–'}` : target ? `${L('Objectif', 'Goal')} : ${show(target)}` : ''}</figcaption></figure>
}

export type BandItem = { from: number, to?: number, kind: 'sleep' | 'sport' | 'meal' | 'move', size?: number, text: string }
/** The whole day on one line: the night, the meals, the training. Hours are counted from midnight. */
export function DayBand({ items, now }: { items: BandItem[], now: number | null }) {
  const x = (h: number) => 6 + Math.max(0, Math.min(24, h)) / 24 * (W - 12), c = { sleep: 'var(--sleep)', sport: 'var(--sport)', meal: 'var(--food)', move: 'var(--move)' }
  return <svg className="ch" viewBox={`0 0 ${W} 62`} role="img" aria-label={items.map(i => i.text).join(', ') || L('Journée vide', 'Empty day')}>
    <rect x="6" y="17" width={W - 12} height="20" rx="10" fill="var(--sunk)" />
    {now != null && <rect x="6" y="17" width={Math.max(20, x(now) - 6)} height="20" rx="10" fill="var(--line)" />}
    {[...items].sort((a, b) => +(a.kind === 'meal') - +(b.kind === 'meal')).map((i, k) => i.kind === 'meal' ? <circle key={k} cx={x(i.from)} cy="27" r={i.size ?? 6} fill={c.meal} stroke="var(--card)" strokeWidth="2" /> : <rect key={k} x={x(i.from)} y={i.kind === 'move' ? 23 : 17} width={Math.max(6, x(i.to ?? i.from) - x(i.from))} height={i.kind === 'move' ? 8 : 20} rx={i.kind === 'move' ? 4 : 7} fill={c[i.kind]} />)}
    {now != null && <><line x1={x(now)} x2={x(now)} y1="8" y2="42" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" /><circle cx={x(now)} cy="8" r="3" fill="var(--ink)" /></>}
    {[0, 6, 12, 18, 24].map(h => <text key={h} x={x(h)} y="57" textAnchor={h === 0 ? 'start' : h === 24 ? 'end' : 'middle'}>{h} h</text>)}
  </svg>
}
/** Year of days: how many were done. */
export function Heat({ counts, today, color, weeks = 26 }: { counts: Map<string, number>, today: string, color: string, weeks?: number }) {
  const end = addDays(today, 6 - (weekdayOf(today) + 6) % 7), s = W / weeks, max = Math.max(1, ...counts.values()), total = [...counts].filter(([d]) => d > addDays(end, -weeks * 7)).length
  return <svg className="ch" viewBox={`0 0 ${W} ${s * 7}`} role="img" aria-label={`${total} ${L('jours actifs', 'active days')}`}>{Array.from({ length: weeks * 7 }, (_, i) => { const d = addDays(end, i - weeks * 7 + 1), n = counts.get(d) ?? 0; return d > today ? null : <rect key={d} x={Math.floor(i / 7) * s + 1} y={i % 7 * s + 1} width={s - 2} height={s - 2} rx="3" fill={n ? color : 'var(--sunk)'} opacity={n ? 0.4 + 0.6 * n / max : 1} /> })}</svg>
}
const STAGES = [['awake', () => L('Éveil', 'Awake'), 'var(--warm)'], ['rem', () => L('Paradoxal', 'REM'), 'var(--water)'], ['light', () => L('Léger', 'Light'), 'var(--sleep)'], ['asleep', () => L('Sommeil', 'Asleep'), 'var(--sleep)'], ['deep', () => L('Profond', 'Deep'), 'var(--act)']] as const
export function SleepStages({ stages }: { stages: Partial<Record<string, number>> }) {
  const rows = STAGES.filter(([k]) => (stages[k] ?? 0) > 0), max = Math.max(1, ...rows.map(([k]) => stages[k]!))
  return <div className="stack" style={{ gap: '.45rem' }}>{rows.map(([k, name, c]) => <div key={k} className="row"><span className="small" style={{ width: '5.4rem' }}>{name()}</span><div className="grow" style={{ height: '.7rem' }}><div style={{ width: `${stages[k]! / max * 100}%`, height: '100%', background: c, borderRadius: '.3rem', minWidth: 4 }} /></div><span className="small tn" style={{ width: '4.2rem', textAlign: 'right' }}>{hm(stages[k]!)}</span></div>)}</div>
}
export { clock, isoOf, timeOf }
