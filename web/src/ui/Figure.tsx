import { useEffect, useRef, useState } from 'react'
import type { Exercise, Muscle } from '@openlife/shared/schema.ts'
import { moveOf } from '../anim/resolve.ts'
import { draw, poseAt, type Seg } from '../anim/rig.ts'
import { useCatalog } from '../lib/catalog.ts'
import { L } from '../lib/i18n.ts'

const C: Record<Seg['c'], string> = { body: 'var(--fig)', far: 'var(--fig-far)', hot: 'var(--hot)', warm: 'var(--warm)', prop: 'var(--fig-prop)', propFill: 'var(--fig-prop)' }
/** The moving figure. `still` shows one frame, for lists. */
export function Figure({ ex, still, size, fill }: { ex: Pick<Exercise, 'anim' | 'primary' | 'secondary' | 'name'>, still?: boolean, size?: number, /** as high as its box */ fill?: boolean }) {
  useCatalog() // a rare move arrives after the app has opened
  const m = moveOf(ex.anim), g = useRef<SVGGElement>(null), [run, setRun] = useState(!still && !matchMedia('(prefers-reduced-motion:reduce)').matches)
  const paint = (phase: number) => m ? draw(m, poseAt(m, phase), ex.primary, ex.secondary) : []
  useEffect(() => {
    if (!m || !run) return
    let id = 0, t0 = performance.now(); const n = m.k.length, s = (m.s ?? 1.1) * 1000, hold = m.loop ? 0 : 0.18
    const frame = (t: number) => {
      const steps = (t - t0) / s
      // Forward through the poses then back, with a short pause at each end.
      const cyc = 2 * (n - 1), u = steps % cyc, i = Math.floor(u), f = Math.min(1, Math.max(0, (u - i - hold / 2) / (1 - hold)))
      const phase = m.loop ? steps % n : i < n - 1 ? i + f * 0.9999 : cyc - i - f
      const segs = draw(m, poseAt(m, Math.max(0, Math.min(phase, m.loop ? n - 0.0001 : n - 1))), ex.primary, ex.secondary), kids = g.current?.children
      if (kids) segs.forEach((x, k) => kids[k]?.setAttribute('d', x.d))
      id = requestAnimationFrame(frame)
    }
    id = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(id)
  }, [m, run, ex])
  if (!m) return null
  const svg = <svg viewBox="-12 -34 224 224" width={size} height={size} className={still ? '' : 'figure'} aria-hidden={still} role={still ? undefined : 'img'} aria-label={still ? undefined : `${L('Animation', 'Animation')} : ${ex.name}`} style={still ? { flex: 'none', background: 'var(--bg)', borderRadius: '.8rem' } : { cursor: 'pointer', ...(fill ? { height: '100%' } : {}) }} onClick={still ? undefined : () => setRun(r => !r)}>
    {!m.top && <path d="M-4 181H204" stroke="var(--line)" strokeWidth="2.5" strokeLinecap="round" />}
    <g ref={g}>{paint(still ? 1 : 0).map((s, i) => <path key={i} d={s.d} strokeLinecap="round" strokeLinejoin="round" stroke={s.w ? C[s.c] : 'none'} strokeWidth={s.w} fill={s.fill ? C[s.c] : 'none'} />)}</g>
  </svg>
  return svg
}

/** Front and back of a body, as simple shapes we drew ourselves. Values from 0 to 1. */
export const SHAPES: { m: Muscle[], d: string, back?: boolean }[] = [
  { m: ['traps'], d: 'M38 34q12-8 24 0l4 5H34Z' }, { m: ['frontDelts', 'sideDelts'], d: 'M31 38a9 9 0 0 0-9 10l1 6 9-7 2-8ZM69 38a9 9 0 0 1 9 10l-1 6-9-7-2-8Z' }, { m: ['chest'], d: 'M35 41h14v15q-9 5-16-3ZM65 41H51v15q9 5 16-3Z' }, { m: ['biceps'], d: 'M22 57l8-6 1 14-7 6ZM78 57l-8-6-1 14 7 6Z' }, { m: ['forearms'], d: 'M21 74l8-5-3 22h-6ZM79 74l-8-5 3 22h6Z' },
  { m: ['abs'], d: 'M42 60h16v26q-8 6-16 0Z' }, { m: ['obliques'], d: 'M34 58l6 2v24l-5-4ZM66 58l-6 2v24l5-4Z' }, { m: ['hipFlexors'], d: 'M36 84l8 6-3 7-7-4ZM64 84l-8 6 3 7 7-4Z' }, { m: ['quads'], d: 'M34 97l8 2 3 32-9 1ZM66 97l-8 2-3 32 9 1Z' }, { m: ['adductors'], d: 'M44 98l5 2v20l-3 6ZM56 98l-5 2v20l3 6Z' }, { m: ['abductors'], d: 'M32 90l3 4-1 14-3-6ZM68 90l-3 4 1 14 3-6Z' },
  { m: ['traps', 'neck'], d: 'M136 32l14-6 14 6-8 10-6 16-6-16Z', back: true }, { m: ['rearDelts', 'sideDelts'], d: 'M131 38a9 9 0 0 0-9 10l1 6 9-6 3-9ZM169 38a9 9 0 0 1 9 10l-1 6-9-6-3-9Z', back: true }, { m: ['triceps'], d: 'M122 57l8-6 1 15-7 5ZM178 57l-8-6-1 15 7 5Z', back: true }, { m: ['forearms'], d: 'M121 74l8-5-3 22h-6ZM179 74l-8-5 3 22h6Z', back: true },
  { m: ['upperBack'], d: 'M136 42l6 2 6 16-3 3-11-7ZM164 42l-6 2-6 16 3 3 11-7Z', back: true }, { m: ['lats'], d: 'M134 58l12 7-2 14-7 3ZM166 58l-12 7 2 14 7 3Z', back: true }, { m: ['lowerBack'], d: 'M146 70h8l3 14q-7 4-14 0Z', back: true }, { m: ['glutes'], d: 'M135 87q8-3 14 2v13q-8 5-15-1ZM165 87q-8-3-14 2v13q8 5 15-1Z', back: true }, { m: ['hamstrings'], d: 'M135 106l13 1-2 26h-9ZM165 106l-13 1 2 26h9Z', back: true }, { m: ['calves'], d: 'M137 138h9l-1 22h-6ZM163 138h-9l1 22h6Z', back: true },
]
/** Outline made of thick rounded strokes: head, trunk, arms and legs. */
const Silhouette = ({ x }: { x: number }) => <g stroke="var(--sunk)" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx={x} cy="13" r="10" fill="var(--sunk)" stroke="none" /><path d={`M${x} 20V34`} strokeWidth="10" /><path d={`M${x - 15} 43H${x + 15}L${x + 10} 72L${x + 11} 92H${x - 11}L${x - 10} 72Z`} strokeWidth="13" fill="var(--sunk)" />{[-1, 1].map(k => <g key={k}><path d={`M${x + k * 21} 46L${x + k * 25} 68L${x + k * 26} 94`} strokeWidth="12" /><path d={`M${x + k * 10} 96L${x + k * 11} 132L${x + k * 10} 172`} strokeWidth="16" /></g>)}</g>
export function BodyMap({ values, color = 'var(--hot)', onPick, picked, label }: { values: Partial<Record<Muscle, number>>, color?: string, onPick?: (m: Muscle) => void, picked?: Muscle | null, label: string }) {
  return <svg viewBox="8 0 184 184" className="ch" style={{ maxHeight: '19rem' }} role="img" aria-label={label}>{[50, 150].map(x => <Silhouette key={x} x={x} />)}
    {SHAPES.map((s, i) => { const v = Math.max(0, ...s.m.map(m => values[m] ?? 0)), on = picked && s.m.includes(picked); return <path key={i} d={s.d} strokeLinejoin="round" fill={on ? 'var(--act)' : color} fillOpacity={on ? 1 : v ? 0.22 + 0.78 * Math.min(1, v) : 0} stroke="var(--card)" strokeWidth=".8" onClick={onPick ? () => onPick(s.m[0]!) : undefined} style={onPick ? { cursor: 'pointer' } : undefined} /> })}</svg>
}
