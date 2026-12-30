import { useState, type ReactNode } from 'react'
import { L } from '../lib/i18n.ts'
import { Btn, Field, Sheet } from '../ui/kit.tsx'

type Map<F extends string> = Partial<Record<F, string>>
/** Lets the person say which column holds what, starting from a guess. `rest` waits behind a fold; its guessed columns are still used. */
export function ColumnSheet<F extends string>({ fields, rest = [], names, columns, sample, guess, intro, ready, foldTitle, children, onRead, onClose }: { fields: readonly F[], rest?: readonly F[], names: Partial<Record<F, string>>, columns: string[], sample: Record<string, string>, guess: Map<F>, intro: ReactNode, ready: (m: Map<F>) => boolean, foldTitle?: string, children?: ReactNode, onRead: (m: Map<F>) => void, onClose: () => void }) {
  const [m, setM] = useState(guess), found = rest.filter(f => m[f]).length
  const field = (f: F) => <Field key={f} label={names[f] ?? f}><select className="in" value={m[f] ?? ''} onChange={e => setM(x => { const n = { ...x }; if (e.target.value) n[f] = e.target.value; else delete n[f]; return n })}><option value="">–</option>{columns.map(x => <option key={x} value={x}>{x} ({(sample[x] ?? '').slice(0, 24)})</option>)}</select></Field>
  return <Sheet title={L('Quelles colonnes ?', 'Which columns?')} onClose={onClose}><p className="soft">{intro}</p>{children}{fields.map(field)}{rest.length > 0 && <details><summary className="b" style={{ minHeight: '2.6rem', display: 'flex', alignItems: 'center', cursor: 'pointer' }}>{foldTitle}{found > 0 ? ` (${found})` : ''}</summary><div className="stack">{rest.map(field)}</div></details>}<Btn k="p" wide disabled={!ready(m)} onClick={() => onRead(m)}>{L('Lire le tableau', 'Read the table')}</Btn></Sheet>
}
