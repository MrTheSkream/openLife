import { Check, Copy, Plus, Timer, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import type { CatalogExercise } from '@openlife/shared/exercises.ts'
import { TAGS, type DoneSet, type Exercise, type Tag, type TargetSet, type Workout } from '@openlife/shared/schema.ts'
import { tidy } from '@openlife/shared/session.ts'
import { inUnitOf, grain, linkLoads, loadNear, spread } from '@openlife/shared/training.ts'
import { useProfile } from '../../lib/derive.ts'
import { L, clock, fmt } from '../../lib/i18n.ts'
import { U, Ux, type Show } from '../../lib/units.ts'
import { buzz } from '../../lib/native.ts'
import { cue, wakeSound } from '../../lib/cues.ts'
import { flash } from '../../lib/flash.ts'
import { useList } from '../../lib/store.ts'
import { Btn, Chip, Field, Num, Sheet, Stepper, Switch, useUi } from '../../ui/kit.tsx'
import { UNum, UStepper } from '../../ui/units.tsx'
import { secs, tagColor, tagName, typeMark, typeName } from './text.tsx'
import './session.css'

export const Dot = ({ c }: { c: Tag }) => <span className="dot" style={{ background: tagColor(c) }} aria-hidden="true" />
export const Swatches = ({ value, onValue, label, clear }: { value?: Tag, onValue: (t: Tag | undefined) => void, label: string, clear?: boolean }) => <div className="row wrap" role="group" aria-label={label} style={{ gap: '.55rem' }}>{TAGS.map(t => <button type="button" key={t} className="swatch" aria-label={tagName(t)} aria-pressed={value === t} style={{ '--c': tagColor(t) } as CSSProperties} onClick={() => onValue(value === t && clear ? undefined : t)}>{value === t && <Check size={18} strokeWidth={3} />}</button>)}</div>

/** Like Field, for steppers and choices: a label would press their first button when its text is touched. */
export const Group = ({ label, hint, children }: { label: ReactNode, hint?: ReactNode, children: ReactNode }) => <div className="field"><span>{label}</span>{children}{hint && <small className="soft">{hint}</small>}</div>
/** What is special about a set, on one line under it. */
export function SetNote({ s, rest = true, u = U }: { s: DoneSet | TargetSet, rest?: boolean, u?: Show }) {
  const l: ReactNode[] = []
  if (s.failure) l.push(<b key="f" style={{ color: 'var(--food)' }}>{L('à l’échec', 'to failure')}</b>)
  if (s.ramp) l.push(<span key="p">{L('Palier', 'Step')}{s.pct ? L(`, ${s.pct} % de ta plus lourde`, `, ${s.pct}% of your heaviest`) : s.underKg ? L(`, ${u.kg.s(s.underKg, 2)} sous ta plus lourde`, `, ${u.kg.s(s.underKg, 2)} under your heaviest`) : ''}</span>)
  if (s.type === 'backoff') l.push(<span key="b">{L('Allègement', 'Back-off')}{s.pct ? L(`, ${s.pct} % de ta plus lourde`, `, ${s.pct}% of your heaviest`) : ''}</span>)
  if (s.type === 'drop') l.push(<span key="d">{L('Dégressive, sans repos', 'Drop set, no rest')}{s.pct ? L(`, ${s.pct} % de la précédente`, `, ${s.pct}% of the one before`) : ''}</span>)
  if (s.type === 'cluster') l.push(<span key="c">{L(`Mini-séries, pause ${secs(s.miniRestSec ?? 15)}`, `Mini-sets, ${secs(s.miniRestSec ?? 15)} apart`)}</span>)
  if (s.band) l.push(<span key="e" className="row" style={{ gap: '.3rem' }}><Dot c={s.band.color} />{s.band.name}{s.band.kg ? ` ${u.kg.s(s.band.kg, 1)}` : ''}</span>)
  if (s.assisted) l.push(<span key="a">{L('avec aide', 'with help')}</span>)
  if (rest && s.restSec != null) l.push(<span key="r">{L('repos', 'rest')} {secs(s.restSec)}</span>)
  return l.length ? <div className="setnote">{l}</div> : null
}
/** Everything one set can be, for a routine or a session. */
export function SetOptions<T extends DoneSet | TargetSet>({ s, m, u = U, onChange }: { s: T, m: Exercise['measure'], u?: Show, onChange: (c: Partial<T>) => void }) {
  const bands = useList('band'), put = (c: Partial<DoneSet>) => onChange(c as Partial<T>), kinds = ['work', 'warmup', 'backoff', 'drop', 'cluster', 'restpause'] as const, timedSet = m === 'time' || m === 'distanceTime'
  const kind = (t: DoneSet['type']) => put({ type: t, ramp: undefined, underKg: undefined, pct: t === 'backoff' || t === 'drop' ? s.pct ?? 80 : undefined, ...(t === 'cluster' ? { parts: s.parts ?? spread([0, 0, 0, 0], s.reps && s.reps >= 4 ? s.reps : 8), reps: s.reps && s.reps >= 4 ? s.reps : 8, miniRestSec: s.miniRestSec ?? 15 } : { parts: undefined, miniRestSec: undefined }) })
  const parts = (l: number[]) => put({ parts: l, reps: l.reduce((a, b) => a + b, 0) })
  return <>
    <div className="chips">{kinds.filter(k => !timedSet || k === 'work' || k === 'warmup').map(k => <Chip key={k} on={s.type === k && !s.ramp} onClick={() => kind(k)}>{typeName(k)}</Chip>)}{s.ramp && <Chip on>{L('Palier de pyramide', 'Pyramid step')}</Chip>}</div>
    {s.ramp && (s.underKg != null ? <Group label={L('Sous ta série la plus lourde', 'Under your heaviest set')}><UStepper q="kg" u={u} label={L('Sous ta série la plus lourde', 'Under your heaviest set')} value={s.underKg} step={[2.5, 5]} min={0.25} max={500} onValue={v => put({ underKg: v })} /></Group> : s.pct ? <Group label={L('En % de ta série la plus lourde', 'In % of your heaviest set')}><Stepper label="%" unit="%" value={s.pct} step={5} min={5} max={100} onValue={v => put({ pct: v })} /></Group> : null)}
    {(s.type === 'backoff' || s.type === 'drop') && <Group label={s.type === 'backoff' ? L('En % de ta série la plus lourde', 'In % of your heaviest set') : L('En % de la série juste avant', 'In % of the set just before')}><Stepper label="%" unit="%" value={s.pct ?? 80} step={5} min={20} max={100} onValue={v => put({ pct: v })} /></Group>}
    {s.type === 'cluster' && s.parts && <><Group label={L('Nombre de mini-séries', 'Number of mini-sets')}><Stepper label={L('Nombre de mini-séries', 'Number of mini-sets')} value={s.parts.length} min={2} max={12} onValue={n => parts(Array.from({ length: n }, (_, i) => s.parts![i] ?? s.parts!.at(-1) ?? 2))} /></Group>
      <div className="field"><span>{L('Répétitions de chacune', 'Reps of each')}</span><div className="row wrap" style={{ gap: '.4rem' }}>{s.parts.map((p, i) => <Num key={i} int aria-label={`${L('Mini-série', 'Mini-set')} ${i + 1}`} style={{ width: '3.4rem', textAlign: 'center' }} value={p} onValue={v => v != null && parts(s.parts!.map((x, k) => k === i ? Math.min(100, v) : x))} />)}</div></div>
      <Group label={L('Pause entre elles', 'Pause between them')}><Stepper label={L('Pause entre elles', 'Pause between them')} unit="s" value={s.miniRestSec ?? 15} step={5} max={120} onValue={v => put({ miniRestSec: v })} /></Group></>}
    {!timedSet && s.type !== 'warmup' && <label className="row between"><span className="grow">{L('Jusqu’à l’échec', 'To failure')}<small className="soft" style={{ display: 'block' }}>{L('Les répétitions prévues sont un minimum.', 'The planned reps are a minimum.')}</small></span><Switch label={L('Jusqu’à l’échec', 'To failure')} on={!!s.failure} onChange={v => put({ failure: v || undefined })} /></label>}
    <label className="row between"><span className="grow">{L('Avec aide (élastique, machine)', 'With help (band, machine)')}<small className="soft" style={{ display: 'block' }}>{L('Le poids noté est alors l’aide reçue. Ne compte jamais comme un record sans aide.', 'The weight is then the help you get. Never counts as an unassisted record.')}</small></span><Switch label={L('Avec aide', 'With help')} on={!!s.assisted} onChange={v => put({ assisted: v || undefined })} /></label>
    {bands.length > 0 && <div className="field"><span>{L('Élastique', 'Band')}</span><div className="chips"><Chip on={!s.band} onClick={() => put({ band: undefined })}>{L('Aucun', 'None')}</Chip>{bands.map(b => <Chip key={b.id} on={s.band?.id === b.id} onClick={() => put({ band: tidy({ id: b.id, name: b.data.name, color: b.data.color, kg: b.data.kg }) })}><Dot c={b.data.color} />{b.data.name}</Chip>)}</div></div>}
    <div className="field"><span>{L('Couleur', 'Colour')}</span><Swatches label={L('Couleur', 'Colour')} value={s.color} clear onValue={t => put({ color: t })} /></div>
    <Group label={L('Repos après cette série', 'Rest after this set')} hint={s.restSec == null ? L('Comme pour l’exercice.', 'Same as the exercise.') : undefined}>{s.restSec == null ? <Btn sm onClick={() => put({ restSec: 180 })}>{L('Régler un repos à part', 'Set its own rest')}</Btn> : <div className="row"><div className="grow"><Stepper label={L('Repos après cette série', 'Rest after this set')} value={s.restSec} step={15} max={900} unit="s" onValue={v => put({ restSec: v })} /></div><Btn sm onClick={() => put({ restSec: undefined })}>{L('Retirer', 'Remove')}</Btn></div>}</Group>
  </>
}
/** Slide a row left to delete, right to copy. */
function Swipe({ onDelete, onCopy, children }: { onDelete: () => void, onCopy: () => void, children: ReactNode }) {
  const [dx, setDx] = useState(0), from = useRef<{ x: number, y: number, on: boolean } | null>(null), on = dx !== 0
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const f = from.current; if (!f) return
    const x = e.clientX - f.x, y = e.clientY - f.y
    if (!f.on) { if (Math.abs(y) > 14 && Math.abs(y) > Math.abs(x)) { from.current = null; return } if (Math.abs(x) < 14 || Math.abs(x) < Math.abs(y) * 1.4) return; f.on = true; e.currentTarget.setPointerCapture(e.pointerId); (document.activeElement as HTMLElement | null)?.blur?.() }
    setDx(Math.max(-150, Math.min(150, x)))
  }
  const end = () => { const d = from.current?.on ? dx : 0; from.current = null; setDx(0); if (d < -90) { buzz(); onDelete() } else if (d > 90) { buzz(); onCopy() } }
  return <div className={`swipe ${on ? 'on' : ''}`} onPointerDown={e => { if (e.isPrimary && e.button === 0) from.current = { x: e.clientX, y: e.clientY, on: false } }} onPointerMove={move} onPointerUp={end} onPointerCancel={() => { from.current = null; setDx(0) }}>
    {on && <div className={`under ${dx < 0 ? 'l' : 'r'}`} aria-hidden="true">{dx < 0 ? <>{L('Supprimer', 'Delete')}&nbsp;<Trash2 size={18} /></> : <><Copy size={18} />&nbsp;{L('Copier', 'Copy')}</>}</div>}<div className="move" style={on ? { transform: `translateX(${dx}px)` } : undefined}>{children}</div></div>
}
export type OnSets = (f: (sets: DoneSet[]) => DoneSet[]) => void
/** The grid where sets are typed and ticked, live or afterwards. */
export function SetGrid({ e, ex, live, step = inUnitOf(e.exerciseId, grain), onSets, onDone, onMini }: { e: Workout['exercises'][number], ex: CatalogExercise | undefined, live?: boolean, step?: number, onSets: OnSets, onDone?: (i: number) => void, onMini?: (i: number, left: number) => void }) {
  const p = useProfile(), { toast } = useUi(), m = ex?.measure ?? 'weightReps', [menu, setMenu] = useState<number | null>(null), effort = p.effort !== 'off' && m !== 'distanceTime', side = ex?.perSide && m !== 'time', x3 = effort || side, u = Ux(e.exerciseId), link = (l: DoneSet[]) => linkLoads(l, step, kg => loadNear(kg, e, step))
  const at = (i: number, c: Partial<DoneSet>) => onSets(l => link(l.map((s, k) => k === i ? tidy({ ...s, ...c }) : s)))
  const drop = (i: number) => { const was = e.sets[i]!; onSets(l => l.filter((_, k) => k !== i)); toast(L('Série supprimée', 'Set deleted'), () => onSets(l => [...l.slice(0, i), was, ...l.slice(i)])) }
  const copy = (i: number) => { onSets(l => { const { at: _, mini: _m, hr: _h, ...s } = l[i]!; return [...l.slice(0, i + 1), { ...s, done: !live }, ...l.slice(i + 1)] }); toast(L('Série copiée', 'Set copied')) }
  const tick = (i: number, on: boolean) => { const s = e.sets[i]!; at(i, { done: on, mini: undefined, at: on && live ? new Date().toISOString() : undefined, ...(on && side && s.repsRight == null && s.reps != null ? { repsRight: s.reps } : {}) }); if (on) { buzz(); onDone?.(i) } }
  let n = 0
  return <div className="sets"><div className={`set sethead ${x3 ? 'x3' : ''}`}><span /><span>{m === 'distanceTime' ? U.km.u() : m === 'weightReps' ? u.kg.u() : m === 'time' ? L('secondes', 'seconds') : `${L('lest', 'added')} (${u.kg.u()})`}</span><span>{m === 'distanceTime' ? 'min' : m === 'time' ? '' : side ? L('gauche', 'left') : 'reps'}</span>{x3 && <span>{side ? L('droite', 'right') : p.effort.toUpperCase()}</span>}<span /></div>
    {e.sets.map((s, i) => {
      if (s.type === 'work' || s.type === 'cluster' || s.type === 'restpause') n++
      const kg = (v: number | undefined) => { const was = s.kg; onSets(l => link(l.map((y, k) => k === i ? tidy({ ...y, kg: v, pct: undefined, underKg: undefined }) : live && k > i && !y.done && y.type === s.type && !y.pct && y.underKg == null && y.kg === was ? tidy({ ...y, kg: v }) : y))) }, minis = s.type === 'cluster' ? s.parts : undefined, made = s.done ? minis?.length ?? 0 : s.mini ?? 0
      return <Swipe key={i} onDelete={() => drop(i)} onCopy={() => copy(i)}><div className={`set ${x3 ? 'x3' : ''} ${s.done ? 'done' : ''}`}>
        <button type="button" className="n" aria-label={`${L('Options de la série', 'Options for set')} ${i + 1}`} onClick={() => setMenu(i)}>{typeMark(s.type, n)}{s.assisted ? '*' : ''}{s.color && <i style={{ background: tagColor(s.color) }} />}</button>
        {m === 'distanceTime' ? <><UNum q="m" aria-label={U.km.u()} value={s.distanceM} onValue={v => at(i, { distanceM: v })} /><Num aria-label="min" value={s.sec != null ? Math.round(s.sec / 6) / 10 : undefined} onValue={v => at(i, { sec: v == null ? undefined : v * 60 })} /></>
          : m === 'time' ? <><Num int aria-label={L('Secondes', 'Seconds')} value={s.sec} onValue={v => at(i, { sec: v })} />{live ? <Hold id={`${e.exerciseId}-${i}`} sec={s.sec ?? 60} done={s.done} onEnd={sec => { at(i, { sec }); tick(i, true) }} /> : <span />}</>
          : <><UNum q="kg" u={u} aria-label={u.kg.u()} value={s.kg} onValue={kg} /><Num int aria-label={L('Répétitions', 'Reps')} value={s.reps} placeholder={s.failure ? 'max' : undefined} onValue={v => at(i, { reps: v, ...(s.parts && v ? { parts: spread(s.parts, v) } : {}) })} /></>}
        {x3 && (side ? <Num int aria-label={L('Répétitions à droite', 'Right side reps')} value={s.repsRight} placeholder={s.reps != null ? String(s.reps) : ''} onValue={v => at(i, { repsRight: v })} /> : <Num aria-label={p.effort} value={s.rir == null ? undefined : p.effort === 'rpe' ? 10 - s.rir : s.rir} onValue={v => at(i, { rir: v == null ? undefined : Math.max(0, Math.min(10, p.effort === 'rpe' ? 10 - v : v)) })} />)}
        <button type="button" className="ck" aria-pressed={s.done} aria-label={`${L('Série', 'Set')} ${i + 1} ${L('faite', 'done')}`} onClick={() => tick(i, !s.done)}><Check strokeWidth={3} /></button></div>
        {minis && <div className="minis">{minis.map((r, k) => <button type="button" key={k} aria-pressed={k < made} aria-label={`${L('Mini-série', 'Mini-set')} ${k + 1}, ${r} reps`} disabled={!live || s.done} onClick={() => { const left = minis.length - k - 1; if (k < made) return at(i, { mini: k || undefined }); if (!left) return tick(i, true); at(i, { mini: k + 1 }); onMini?.(i, left) }}>{r}</button>)}</div>}<SetNote s={s} u={u} /></Swipe>
    })}
    <Btn sm onClick={() => onSets(l => { const x = l.at(-1); if (!x) return [{ type: 'work', done: !live }]; const { at: _, mini: _m, hr: _h, ...s } = x; return [...l, { ...s, done: !live, type: s.type === 'warmup' ? 'work' : s.type }] })}><Plus size={17} />{L('Série', 'Set')}</Btn>
    {menu != null && e.sets[menu] && <Sheet title={`${L('Série', 'Set')} ${menu + 1}`} onClose={() => setMenu(null)}><SetOptions s={e.sets[menu]!} m={m} u={u} onChange={c => at(menu, c)} /><div className="row"><Btn className="grow" onClick={() => { copy(menu); setMenu(null) }}><Copy size={18} />{L('Copier', 'Copy')}</Btn><Btn k="d" className="grow" onClick={() => { drop(menu); setMenu(null) }}><Trash2 size={18} />{L('Supprimer la série', 'Delete the set')}</Btn></div></Sheet>}
  </div>
}
type Held = { id: string, t0: number }
const READY = 5, heldAt = (id: string) => { try { const h = JSON.parse(localStorage.getItem('ol.hold') ?? 'null') as Held | null; return h?.id === id && Date.now() - h.t0 < 3600000 ? h.t0 : null } catch { return null } }
/** Counts a hold down, after a few seconds to get into place, then up again for whoever holds longer. Its start is kept on the phone, so a reload does not lose it. */
function Hold({ id, sec, done, onEnd }: { id: string, sec: number, done: boolean, onEnd: (sec: number) => void }) {
  const [t0, setT0] = useState<number | null>(() => done ? null : heldAt(id)), [now, setNow] = useState(Date.now()), said = useRef(0)
  useEffect(() => { if (t0 == null) return; said.current = Math.floor((Date.now() - t0) / 1000); const i = setInterval(() => setNow(Date.now()), 200); return () => clearInterval(i) }, [t0])
  const s = t0 == null ? 0 : Math.floor((now - t0) / 1000), stop = () => { setT0(null); localStorage.removeItem('ol.hold') }
  useEffect(() => { if (t0 == null || s <= said.current) return; said.current = s; if (s === 0) cue('go'); else if (s === sec) { cue('stop'); flash() } else if ((s < 0 && s >= -3) || (sec - s <= 3 && s < sec)) cue('count'); else if (sec >= 20 && s === Math.round(sec / 2)) cue('half') }, [s, sec, t0])
  // Ticked another way, on the watch for example: nothing is left to time.
  useEffect(() => { if (done && t0 != null) stop() }, [done])
  return <Btn sm {...(t0 == null ? {} : { k: 'p' as const })} disabled={done} aria-label={t0 != null && s < 0 ? `${L('Prépare-toi', 'Get ready')} ${-s}` : undefined} onClick={() => { if (t0 == null) { wakeSound(); const t = Date.now(); setNow(t); setT0(t + READY * 1000); localStorage.setItem('ol.hold', JSON.stringify({ id, t0: t + READY * 1000 })) } else { stop(); if (s >= 1) onEnd(s) } }}><Timer size={16} />{t0 == null ? L('Chrono', 'Timer') : s < 0 ? `${-s}…` : s <= sec ? clock(sec - s) : `+${clock(s - sec)}`}</Btn>
}
