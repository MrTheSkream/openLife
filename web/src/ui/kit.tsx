import { ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react'
import { createContext, isValidElement, useCallback, useContext, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type InputHTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { L, comma } from '../lib/i18n.ts'
import { back } from '../lib/router.ts'
import { save, type Edit } from '../lib/store.ts'

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { k?: 'p' | 't' | 'd' | 'g', wide?: boolean, sm?: boolean }
export const Btn = ({ k, wide, sm, className = '', ...p }: BtnProps) => <button type="button" {...p} className={`btn ${k ?? ''} ${wide ? 'w' : ''} ${sm ? 's' : ''} ${className}`} />
export const Icon = ({ label, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) => <button type="button" {...p} className="ib" aria-label={label}>{children}</button>
export function Page({ title, parent, right, children, bare }: { title: ReactNode, parent?: string, right?: ReactNode, children: ReactNode, bare?: boolean }) {
  return <main className={`app ${bare ? 'bare' : ''}`}><div className="top">{parent != null && <Icon label={L('Retour', 'Back')} onClick={() => back(parent)}><ChevronLeft /></Icon>}<h1>{title}</h1>{right}</div><div className="stack">{children}</div></main>
}
export const Item = ({ icon, title, sub, value, onClick, href, chevron, right }: { icon?: ReactNode, title: ReactNode, sub?: ReactNode, value?: ReactNode, onClick?: () => void, href?: string, chevron?: boolean, right?: ReactNode }) => {
  const inner = <>{icon}<span className="t">{title}{sub && <small>{sub}</small>}</span>{value != null && <span className="v tn">{value}</span>}{right}{(chevron ?? !!href) && <ChevronRight size={18} className="soft" />}</>
  return href ? <a className="item" href={`#${href}`}>{inner}</a> : onClick ? <button type="button" className="item" onClick={onClick}>{inner}</button> : <div className="item">{inner}</div>
}
export function Field({ label, hint, children }: { label: ReactNode, hint?: ReactNode, children: ReactNode }) {
  // A group of buttons names itself: inside a label, a tap on the words would press its first button.
  const Tag = isValidElement<{ label?: unknown }>(children) && children.props.label != null ? 'div' : 'label'
  return <Tag className="field"><span>{label}</span>{children}{hint && <small className="soft">{hint}</small>}</Tag>
}
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={`in ${p.className ?? ''}`} />
/** Number box that accepts a comma, and stays empty rather than showing a zero nobody typed. */
export function Num({ value, onValue, int, style, ...p }: { value: number | undefined, onValue: (n: number | undefined) => void, int?: boolean } & Omit<InputHTMLAttributes<HTMLInputElement>, 'value'>) {
  const show = (v: number | undefined) => v == null ? '' : String(v).replace('.', comma())
  const [t, setT] = useState(show(value)), typing = useRef(false)
  useEffect(() => { if (!typing.current) setT(show(value)) }, [value])
  return <input {...p} style={style} className={`in ${p.className ?? ''}`} inputMode={int ? 'numeric' : 'decimal'} value={t} onFocus={e => { typing.current = true; e.target.select(); p.onFocus?.(e) }} onBlur={e => { typing.current = false; setT(show(value)); p.onBlur?.(e) }}
    onChange={e => { const s = e.target.value.replace(int ? /\D/g : /[^\d.,]/g, ''); setT(s); const n = parseFloat(s.replace(',', '.')); onValue(Number.isFinite(n) ? n : undefined) }} />
}
export function Stepper({ value, onValue, step = 1, min = 0, max = 100000, unit, label }: { value: number, onValue: (n: number) => void, step?: number, min?: number, max?: number, unit?: string, label: string }) {
  const set = (n: number) => onValue(Math.round(Math.min(max, Math.max(min, n)) * 100) / 100)
  return <div className="row" role="group" aria-label={label}><Icon label={L('Moins', 'Less')} onClick={() => set(value - step)}><Minus /></Icon><Num aria-label={label} value={value} onValue={n => n != null && set(n)} style={{ textAlign: 'center', fontWeight: 650, minWidth: 0 }} />{unit && <span className="soft">{unit}</span>}<Icon label={L('Plus', 'More')} onClick={() => set(value + step)}><Plus /></Icon></div>
}
export const Seg = <T extends string>({ value, onValue, options, label }: { value: T, onValue: (v: T) => void, options: [T, string][], label: string }) => <div className="seg" role="group" aria-label={label}>{options.map(([v, l]) => <button type="button" key={v} aria-pressed={v === value} onClick={() => onValue(v)}>{l}</button>)}</div>
export const Chip = ({ on, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { on?: boolean }) => <button type="button" aria-pressed={on ?? false} {...p} className="chip" />
export const Switch = ({ on, onChange, label }: { on: boolean, onChange: (v: boolean) => void, label: string }) => <button type="button" role="switch" aria-checked={on} aria-label={label} className="sw" onClick={() => onChange(!on)} />
export const Bar = ({ value, max, planned = 0, color }: { value: number, max: number, planned?: number, color: string }) => { const p = (n: number) => `${Math.min(100, max > 0 ? n / max * 100 : 0)}%`; return <div className="bar" style={{ '--c': color } as CSSProperties}>{planned > 0 && <i className="pl" style={{ width: p(value + planned) }} />}<i style={{ width: p(value), position: 'relative' }} /></div> }
export const Empty = ({ children, action }: { children: ReactNode, action?: ReactNode }) => <div className="empty"><p>{children}</p>{action}</div>

let openSheets = 0
export function Sheet({ title, onClose, children, right }: { title: ReactNode, onClose: () => void, children: ReactNode, right?: ReactNode }) {
  const id = useId(), box = useRef<HTMLDivElement>(null), close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null, y = document.body.style.overflow
    openSheets++; document.body.style.overflow = 'hidden'; box.current?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); close.current() }
      if (e.key === 'Tab') { const f = [...box.current!.querySelectorAll<HTMLElement>('button,input,select,textarea,a[href]')].filter(x => !x.hasAttribute('disabled')); const a = f[0], z = f.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z?.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a?.focus() } }
    }
    const el = box.current!; el.addEventListener('keydown', key)
    return () => { openSheets--; el.removeEventListener('keydown', key); if (!openSheets) document.body.style.overflow = y; was?.focus?.() }
  }, [])
  return createPortal(<><div className="veil" onClick={onClose} /><div className="sheet" role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1} ref={box}><header><h2 id={id}>{title}</h2>{right}<Icon label={L('Fermer', 'Close')} onClick={onClose}><X /></Icon></header><div className="body stack">{children}</div></div></>, document.body)
}

type Toast = { text: string, undo?: () => void }
const Ctx = createContext<{ toast: (text: string, undo?: Edit[] | (() => void)) => void, ask: (o: { title: string, text?: string, ok: string, danger?: boolean }) => Promise<boolean> }>(null!)
export const useUi = () => useContext(Ctx)
export function Ui({ children }: { children: ReactNode }) {
  const [t, setT] = useState<Toast | null>(null), timer = useRef(0), [q, setQ] = useState<{ title: string, text?: string, ok: string, danger?: boolean, done: (v: boolean) => void } | null>(null)
  const toast = useCallback((text: string, undo?: Edit[] | (() => void)) => { clearTimeout(timer.current); setT({ text, ...(undo ? { undo: Array.isArray(undo) ? () => save(undo) : undo } : {}) }); timer.current = window.setTimeout(() => setT(null), undo ? 6000 : 3200) }, [])
  const ask = useCallback((o: { title: string, text?: string, ok: string, danger?: boolean }) => new Promise<boolean>(done => setQ({ ...o, done: v => { setQ(null); done(v) } })), [])
  return <Ctx.Provider value={{ toast, ask }}>{children}
    <div className="toast" role="status">{t && <div>{t.text}{t.undo && <button onClick={() => { t.undo!(); setT(null) }}>{L('Annuler', 'Undo')}</button>}</div>}</div>
    {q && <Sheet title={q.title} onClose={() => q.done(false)}>{q.text && <p className="soft">{q.text}</p>}<Btn k={q.danger ? 'd' : 'p'} wide onClick={() => q.done(true)}>{q.ok}</Btn><Btn wide onClick={() => q.done(false)}>{L('Annuler', 'Cancel')}</Btn></Sheet>}
  </Ctx.Provider>
}
