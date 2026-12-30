import { useState } from 'react'
import { rack } from '@openlife/shared/loads.ts'
import type { Gym } from '@openlife/shared/schema.ts'
import { L } from '../../lib/i18n.ts'
import { U } from '../../lib/units.ts'
import { put } from '../../lib/store.ts'
import { UNum } from '../../ui/units.tsx'

/** The dumbbells of a place, said the way people know them: from, to, and by how much they go up. */
export function Rack({ id, gym: g }: { id: string, gym: Gym }) {
  const l = [...g.dumbbells].sort((a, b) => a - b), [v, setV] = useState<(number | undefined)[]>(() => l.length ? [l[0], l.at(-1), l.length > 1 ? Math.round((l[1]! - l[0]!) * 1e4) / 1e4 : undefined] : [undefined, undefined, undefined])
  const set = (i: number, x: number | undefined) => { const n = v.map((y, k) => k === i ? x : y), [a, b, by] = n; setV(n); if (n.every(y => y == null)) put('gym', id, { ...g, dumbbells: [] }); else if (a && b && by) { const r = rack(a, b, by).filter(y => y >= 0.5 && y <= 200); if (r.length) put('gym', id, { ...g, dumbbells: r }) } }
  const names = [L('De', 'From'), L('À', 'Up to'), L('Tous les', 'Every')]
  return <><p className="b">{L('Haltères', 'Dumbbells')}</p><div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '.6rem' }}>{names.map((n, i) => <label className="field" key={i}><span>{n} ({U.kg.u()})</span><UNum q="kg" aria-label={`${L('Haltères', 'Dumbbells')}, ${n}`} value={v[i]} onValue={x => set(i, x)} /></label>)}</div>
    <p className="small soft">{l.length > 3 ? `${l.slice(0, 3).map(x => U.kg.n(x, 2)).join(', ')} … ${U.kg.s(l.at(-1), 2)}` : l.length ? `${l.map(x => U.kg.n(x, 2)).join(', ')} ${U.kg.u()}` : L('Pour que les pyramides et les calculateurs tombent sur des haltères qui existent.', 'So that pyramids and calculators land on dumbbells that exist.')}</p></>
}
