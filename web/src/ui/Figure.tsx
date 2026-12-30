import { Fragment, memo, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import type { Exercise, Muscle } from '@openlife/shared/schema.ts'
import { around } from '../anim/frame.ts'
import { bodyMap, muscleAt } from '../anim/map.ts'
import { moveOf } from '../anim/resolve.ts'
import { draw, poseAt, type Seg } from '../anim/rig.ts'
import type { Move, P } from '../anim/types.ts'
import { useCatalog } from '../lib/catalog.ts'
import { L } from '../lib/i18n.ts'
import { muscleName } from '../pages/train.tsx'

// Written as text: a list of forty figures is much quicker to put on screen than with one element of React per path.
const markup = (l: readonly Seg[]) => l.map(s => `<path class="${s.c}" d="${s.d}"${s.w ? ` stroke-width="${s.w}"` : ''}/>`).join('')
type Shown = Pick<Exercise, 'anim' | 'primary' | 'secondary' | 'name'>
const kept = new Map<string, string>()
function frame(m: Move, ex: Shown, phase: number, small: boolean): string {
  const k = `${ex.anim} ${phase} ${small} ${ex.primary} ${ex.secondary}`; let h = kept.get(k)
  if (!h) { if (kept.size > 300) kept.clear(); kept.set(k, h = `${m.top ? '' : '<path d="M-4 181H204" stroke="var(--line)" stroke-width="2.5" stroke-linecap="round"/>'}<g class="fg${small ? ' small' : ''}">${markup(draw(m, poseAt(m, phase), ex.primary, ex.secondary, small))}</g>`) } return h
}
/** A small frame comes closer to the body, or a lying one would be a few pixels high. */
function close(m: Move, phase: number): string {
  const p = poseAt(m, phase), t = p.t * Math.PI / 180, pts: P[] = [p.h, [p.h[0] + 82 * Math.sin(t), p.h[1] - 82 * Math.cos(t)], p.a, p.b ?? p.a, p.f, p.g ?? p.f, ...(m.v === 'front' ? [p.a, p.f].map((q): P => [200 - q[0], q[1]]) : [])]
  const x = pts.map(q => q[0]), y = pts.map(q => q[1]), [l, r, u, d] = [Math.min(...x) - 14, Math.max(...x) + 14, Math.min(...y) - 10, Math.max(Math.max(...y) + 8, m.top ? 0 : 150)], s = Math.min(224, Math.max(132, r - l, d - u)), at = (n: number, a: number) => Math.round(Math.min(a + 224 - s, Math.max(a, n)))
  return `${at((l + r - s) / 2, -12)} ${at(m.top ? (u + d - s) / 2 : d - s, -34)} ${Math.round(s)} ${Math.round(s)}`
}
/** The moving figure. `still` shows one frame, for lists. */
export function Figure({ ex, still, size, fill }: { ex: Shown, still?: boolean, size?: number, /** as high as its box */ fill?: boolean }) {
  useCatalog() // a rare move arrives after the app has opened
  const m = moveOf(ex.anim), svg = useRef<SVGSVGElement>(null), [run, setRun] = useState(!still && !matchMedia('(prefers-reduced-motion:reduce)').matches), small = !!still && !!size && size <= 80
  useEffect(() => {
    if (!m || !run) return
    let id = 0, t0 = performance.now(); const n = m.k.length, s = (m.s ?? 1.1) * 1000, hold = m.loop ? 0 : 0.18
    const frame = (t: number) => {
      const steps = (t - t0) / s
      // Forward through the poses then back, with a short pause at each end.
      const cyc = 2 * (n - 1), u = steps % cyc, i = Math.floor(u), f = Math.min(1, Math.max(0, (u - i - hold / 2) / (1 - hold)))
      const phase = m.loop ? steps % n : i < n - 1 ? i + f * 0.9999 : cyc - i - f
      const segs = draw(m, poseAt(m, Math.max(0, Math.min(phase, m.loop ? n - 0.0001 : n - 1))), ex.primary, ex.secondary), kids = svg.current?.lastElementChild?.children
      if (kids) segs.forEach((x, k) => { if (last[k] !== x.d) kids[k]?.setAttribute('d', last[k] = x.d) })
      id = requestAnimationFrame(frame)
    }, last: string[] = []
    id = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(id)
  }, [m, run, ex])
  // The same object each time, or React would write the first frame again over a paused one.
  const html = useMemo(() => ({ __html: m ? frame(m, ex, still ? 1 : 0, small) : '' }), [m, ex, still, small])
  if (!m) return null
  const box = small ? close(m, 1) : around(m)
  if (still) return <svg viewBox={box} width={size} height={size} className="still" aria-hidden dangerouslySetInnerHTML={html} />
  return <svg ref={svg} viewBox={box} width={size} height={size} className="figure" role="img" aria-label={`${L('Animation', 'Animation')} : ${ex.name}`} style={fill ? { height: '100%' } : undefined} onClick={() => setRun(r => !r)} dangerouslySetInnerHTML={html} />
}

/** The body that never changes, under and over the muscles. */
const Art = memo(({ part }: { part: 'base' | 'lines' | 'arms' }) => <g className="fg" pointerEvents="none" dangerouslySetInnerHTML={{ __html: markup(bodyMap()[part]) }} />)
/** Front and back of the same character. Values from 0 to 1. `hatch` draws the muscles under 1 with stripes, so that colour is not the only difference. */
export function BodyMap({ values, color = 'var(--hot)', onPick, picked, label, hatch }: { values: Partial<Record<Muscle, number>>, color?: string, onPick?: (m: Muscle) => void, picked?: Muscle | null, label: string, hatch?: boolean }) {
  const { zones } = bodyMap(), id = useId(), seen = new Set<Muscle>()
  // A finger that lands beside a small muscle still gets it.
  const tap = (e: MouseEvent<SVGSVGElement>) => { const c = e.currentTarget.getScreenCTM(); if (!c || !onPick) return; const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(c.inverse()), m = (e.target as Element).getAttribute?.('data-m') as Muscle | null ?? muscleAt(q.x, q.y); if (m) onPick(m) }
  const key = (e: KeyboardEvent, m: Muscle) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick!(m) } }
  const draws = (arm: boolean) => zones.filter(z => z.arm === arm).map(z => { const v = Math.min(1, values[z.m] ?? 0), on = picked === z.m, first = !seen.has(z.m); seen.add(z.m)
      // Its own light ground first: a pale colour over the dark shorts would look like another one.
      return <Fragment key={z.m + z.back}>{(v > 0 || on) && <path d={z.d} fill="var(--fig)" pointerEvents="none" />}<path d={z.d} data-m={z.m} className={v || on ? 'z on' : 'z'} fill={on ? 'var(--act)' : hatch && v && v < 1 ? `url(#${id})` : color} fillOpacity={on || hatch && v ? 1 : v ? 0.3 + 0.7 * v : 0}
        {...(onPick ? first ? { role: 'button', tabIndex: 0, 'aria-label': muscleName(z.m), 'aria-pressed': on || v > 0, onKeyDown: (e: KeyboardEvent) => key(e, z.m) } : { 'aria-hidden': true } : {})} /></Fragment> })
  return <svg viewBox="10 1 180 185" className="ch map" style={{ maxHeight: '21rem', ...(onPick ? { cursor: 'pointer' } : {}) }} role={onPick ? 'group' : 'img'} aria-label={label} onClick={onPick ? tap : undefined}>
    {hatch && <pattern id={id} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H3V3H0Z" fill={color} opacity=".28" /><path d="M0 1.5H3" stroke={color} strokeWidth="1.3" /></pattern>}
    <Art part="base" />{draws(false)}<Art part="lines" /><Art part="arms" />{draws(true)}</svg>
}
/** What an exercise works: the map, and the names in words. */
export function Worked({ ex }: { ex: Pick<Exercise, 'primary' | 'secondary'> }) {
  const main = ex.primary.filter(m => m !== 'cardio'), aid = ex.secondary.filter(m => m !== 'cardio'), names = (l: Muscle[]) => l.map(m => muscleName(m)).join(', '), title = L('Muscles principaux', 'Main muscles'), helps = L('Muscles qui aident', 'Helper muscles')
  if (!main.length && !aid.length) return null
  return <section className="card worked"><BodyMap hatch values={Object.fromEntries([...aid.map(m => [m, 0.5]), ...main.map(m => [m, 1])])} label={[main.length && `${title} : ${names(main)}`, aid.length && `${helps} : ${names(aid)}`].filter(Boolean).join('. ')} />
    <dl>{main.length > 0 && <><dt>{title}</dt>{main.map(m => <dd key={m}><i />{muscleName(m)}</dd>)}</>}{aid.length > 0 && <><dt>{helps}</dt>{aid.map(m => <dd key={m} className="aid"><i />{muscleName(m)}</dd>)}</>}</dl></section>
}
