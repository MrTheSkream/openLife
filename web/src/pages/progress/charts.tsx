import { useState } from 'react'
import { fmt } from '../../lib/i18n.ts'

const W = 340
/** One column per week or month. Tap one to read it, the last one is read first. */
export function Columns({ data, color, show, label, h = 140 }: { data: { key: string, name: string, long: string, v: number | null }[], color: string, show: (v: number) => string, label: string, h?: number }) {
  const [pick, setPick] = useState<number | null>(null), max = Math.max(1e-9, ...data.map(d => d.v ?? 0)) * 1.06, w = W / data.length, y = (v: number) => (h - 20) * (1 - v / max), every = Math.ceil(data.length / 7), sel = data[pick ?? data.length - 1]
  return <figure><figcaption className="row between" style={{ marginBottom: '.5rem' }}><span className="small soft">{sel?.long}</span><b className="num tn">{sel?.v != null ? show(sel.v) : '–'}</b></figcaption>
    <svg className="ch" viewBox={`0 0 ${W} ${h}`} role="img" aria-label={`${label}. ${data.filter(d => d.v).map(d => `${d.long}: ${show(d.v!)}`).join(', ')}`}><line x1="0" x2={W} y1={h - 20} y2={h - 20} stroke="var(--line)" />
      {data.map((d, i) => <g key={d.key} onClick={() => setPick(i)} onPointerEnter={e => e.pointerType === 'mouse' && setPick(i)}><rect x={i * w} y="0" width={w} height={h} fill="transparent" />{d.v ? <rect x={i * w + w * 0.14} y={y(d.v)} width={w * 0.72} height={Math.max(2, h - 20 - y(d.v))} rx={Math.min(4, w * 0.2)} fill={color} opacity={pick == null || pick === i ? 1 : 0.4} /> : null}
        {(data.length - 1 - i) % every === 0 && <text x={Math.min(W - 12, Math.max(12, i * w + w / 2))} y={h - 4} textAnchor="middle">{d.name}</text>}</g>)}
    </svg></figure>
}
/** Share between two sides, with the middle marked. */
export function Tug({ share, label }: { share: number, label: string }) {
  return <div className="tug" role="img" aria-label={label}><i style={{ width: `${share * 100}%` }} /><b /></div>
}
/** The level reached on a scale cut in steps, and where the next one starts. */
export function LevelBar({ level, share, steps, label }: { level: number, share: number, steps: readonly number[], label: string }) {
  return <div className="lvl" role="img" aria-label={label}>{steps.map((s, i) => { const end = steps[i + 1] ?? 1, f = Math.max(0, Math.min(1, (share - s) / (end - s))); return <span key={s}><i style={{ width: `${i < level ? 100 : i === level ? f * 100 : 0}%` }} /></span> })}</div>
}
export function Ring({ value, max, size = 64, color, children }: { value: number, max: number, size?: number, color: string, children?: React.ReactNode }) {
  const r = 26, c = 2 * Math.PI * r, p = max > 0 ? Math.min(1, value / max) : 0
  return <div className="ring" style={{ width: size, height: size }} role="img" aria-label={`${fmt(p * 100)} %`}><svg viewBox="0 0 64 64" width={size} height={size}><circle cx="32" cy="32" r={r} fill="none" stroke="var(--sunk)" strokeWidth="8" /><circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${p * c} ${c}`} transform="rotate(-90 32 32)" opacity={p ? 1 : 0} /></svg><div>{children}</div></div>
}
