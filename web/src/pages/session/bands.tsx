import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useRec, useList, add, put, remove } from '../../lib/store.ts'
import { L } from '../../lib/i18n.ts'
import { U } from '../../lib/units.ts'
import { Btn, Field, Icon, Input, Item, Sheet, useUi } from '../../ui/kit.tsx'
import { UNum } from '../../ui/units.tsx'
import { Dot, Swatches } from './sets.tsx'
import { tagName } from './text.tsx'

/** Resistance bands: a name, a colour, and the resistance when it is known. */
export function Bands() {
  const l = useList('band'), [open, setOpen] = useState<string | null>(null), b = useRec('band', open ?? undefined), { toast } = useUi()
  const create = () => { const free = (['yellow', 'red', 'green', 'blue', 'black', 'purple', 'orange', 'grey', 'pink'] as const).find(c => !l.some(x => x.data.color === c)) ?? 'red'; setOpen(add('band', { name: tagName(free), color: free })) }
  return <><h2 className="sec">{L('Mes élastiques', 'My bands')}<Icon label={L('Ajouter un élastique', 'Add a band')} onClick={create}><Plus /></Icon></h2>
    {l.length ? <div className="list">{l.map(x => <Item key={x.id} icon={<Dot c={x.data.color} />} title={x.data.name} value={x.data.kg ? `${U.kg.s(x.data.kg, 1)}` : undefined} onClick={() => setOpen(x.id)} chevron />)}</div> : <p className="small soft">{L('Choisis ensuite l’élastique dans les options de chaque série.', 'Then pick the band in the options of each set.')}</p>}
    {open && b && <Sheet title={b.name} onClose={() => setOpen(null)}><Field label={L('Nom', 'Name')}><Input value={b.name} maxLength={60} onChange={e => e.target.value && put('band', open, { ...b, name: e.target.value })} /></Field><div className="field"><span>{L('Couleur', 'Colour')}</span><Swatches label={L('Couleur', 'Colour')} value={b.color} onValue={c => c && put('band', open, { ...b, color: c, ...(b.name === tagName(b.color) ? { name: tagName(c) } : {}) })} /></div>
      <Field label={L(`Résistance (${U.kg.u()}), si tu la connais`, `Resistance (${U.kg.u()}), if you know it`)} hint={L('Connue, elle compte dans le volume et les records. Sinon, rien n’est inventé.', 'When known, it counts in volume and records. Otherwise nothing is made up.')}><UNum q="kg" value={b.kg} aria-label={L('Résistance', 'Resistance')} onValue={v => { const { kg: _, ...x } = b; put('band', open, v ? { ...x, kg: Math.min(300, v) } : x) }} /></Field>
      <Btn k="d" onClick={() => { setOpen(null); toast(L('Supprimé', 'Deleted'), remove('band', open)) }}>{L('Supprimer', 'Delete')}</Btn></Sheet>}</>
}
