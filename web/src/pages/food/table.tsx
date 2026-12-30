import { FileUp, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { TABLE_FIELDS, TABLE_LIMIT, foodOf, guessTable, keyOf, readTable, tableOf, type Table, type TableField, type TableFood, type TableMap } from '@openlife/shared/foodtable.ts'
import { importWrites } from '@openlife/shared/import-apply.ts'
import { sum } from '@openlife/shared/nutrition.ts'
import { L, fmt, getLang } from '../../lib/i18n.ts'
import { fileText } from '../../lib/files.ts'
import { U } from '../../lib/units.ts'
import { get, save, type Edit } from '../../lib/store.ts'
import { Btn, Empty, Field, Input, Sheet, useUi } from '../../ui/kit.tsx'
import { ColumnSheet } from '../columns.tsx'
import { nutrientName } from './common.tsx'

const FIRST = ['name', 'nameEn', 'brand', 'barcode', 'portion', 'energy', 'protein', 'carbs', 'fat', 'fiber', 'sugar', 'satFat', 'salt'] as const, REST = TABLE_FIELDS.filter(f => !(FIRST as readonly string[]).includes(f))
const fieldName = (f: TableField) => f === 'name' ? L('Nom', 'Name') : f === 'nameEn' ? L('Nom en anglais', 'English name') : f === 'brand' ? L('Marque', 'Brand') : f === 'barcode' ? L('Code-barres', 'Barcode') : f === 'portion' ? L('Poids d’une portion', 'Weight of a serving') : f === 'energy' ? 'Calories' : nutrientName(f)
const MAX = 30e6
/** Asks for a file and hands over its table. */
export function TableFile({ label, onTable, k }: { label: string, onTable: (t: Table, name: string) => void, k?: 'p' | 't' }) {
  const input = useRef<HTMLInputElement>(null), { toast } = useUi()
  const open = async (f: File) => { const t = f.size > MAX ? null : tableOf(await fileText(f)); if (t) onTable(t, f.name.replace(/\.\w+$/, '')); else toast(f.size > MAX ? L('Ce fichier est trop gros', 'This file is too big') : L('Aucun tableau dans ce fichier. Enregistre-le en CSV depuis ton tableur.', 'No table in this file. Save it as CSV from your spreadsheet.')) }
  return <><input ref={input} type="file" accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values" hidden aria-label={L('Table d’aliments', 'Food table')} onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void open(f) }} /><Btn k={k ?? 't'} onClick={() => input.current?.click()}><Upload size={18} />{label}</Btn></>
}
/** The preview at once when every main column was recognised, else the columns first; then `onSave`. Nothing is written before the last button. */
export function TableImport({ table, name: first, shared, onSave, onClose }: { table: Table, name: string, shared?: boolean, onSave: (foods: TableFood[], name: string, source: string) => Promise<boolean>, onClose: () => void }) {
  const [map, setMap] = useState<TableMap>(() => guessTable(table)), [read, setRead] = useState<ReturnType<typeof readTable> | null>(() => map.name && map.energy && map.protein && map.carbs && map.fat ? readTable(table, map) : null), [name, setName] = useState(first.slice(0, 80)), [source, setSource] = useState(''), [find, setFind] = useState(''), [show, setShow] = useState(8), [busy, setBusy] = useState(false)
  if (!read) return <ColumnSheet fields={FIRST} rest={REST} names={Object.fromEntries(TABLE_FIELDS.map(f => [f, fieldName(f)]))} columns={table.columns} sample={table.sample} guess={map} ready={m => !!m.name && !!(m.energy || (m.protein && m.carbs && m.fat))} foldTitle={L('Vitamines, minéraux et autres', 'Vitamins, minerals and more')} intro={L('Vérifie où se trouve chaque valeur, pour 100 g. Les unités écrites dans les titres (mg, µg, kJ, sodium) sont converties.', 'Check where each value is, per 100 g. Units written in the headings (mg, µg, kJ, sodium) are converted.')} onRead={m => { setMap(m); setRead(readTable(table, m)) }} onClose={onClose} />
  const q = find.trim().toLowerCase(), l = q ? read.foods.filter(f => `${f.name} ${f.en ?? ''} ${f.brand ?? ''}`.toLowerCase().includes(q)) : read.foods, partial = sum(read.foods.slice(0, 500).map(f => f.per100)).partial.size
  return <Sheet title={L('Aperçu de la table', 'Table preview')} onClose={onClose}>
    {!read.foods.length ? <Empty action={<Btn onClick={() => setRead(null)}>{L('Revoir les colonnes', 'Check the columns')}</Btn>}>{L('Aucune ligne lisible : il faut au moins un nom et des calories pour 100 g.', 'No line can be read: a name and calories per 100 g are the least.')}</Empty> : <>
      <p><b className="tn">{fmt(read.foods.length)}</b> {L('aliments prêts. Rien n’est encore écrit.', 'foods ready. Nothing is written yet.')}</p>
      {(read.skipped > 0 || read.over > 0) && <p className="small soft">{read.skipped > 0 && L(`Lignes laissées de côté (sans nom, sans calories, en double ou impossibles) : ${fmt(read.skipped)}.`, `Lines left out (no name, no calories, repeated or impossible): ${fmt(read.skipped)}.`)}{read.over > 0 && ` ${L(`Au-delà de ${fmt(TABLE_LIMIT)} aliments, ${fmt(read.over)} lignes n’entrent pas.`, `Beyond ${fmt(TABLE_LIMIT)} foods, ${fmt(read.over)} lines do not fit.`)}`}</p>}
      <Field label={L('Nom de la table', 'Name of the table')}><Input value={name} maxLength={80} onChange={e => setName(e.target.value)} /></Field>
      {shared && <Field label={L('D’où vient-elle ? (licence, site…)', 'Where is it from? (licence, website…)')}><Input value={source} maxLength={200} onChange={e => setSource(e.target.value)} /></Field>}
      {read.foods.length > 8 && <Input type="search" value={find} placeholder={L('Chercher dans la table', 'Search the table')} aria-label={L('Chercher dans la table', 'Search the table')} onChange={e => { setFind(e.target.value); setShow(8) }} />}
      <div className="list">{l.slice(0, show).map(f => <div className="item" key={keyOf(f)}><span className="t">{getLang() === 'en' && f.en ? f.en : f.name}<small className="tn">{[f.brand, f.portion && L(`portion ${fmt(f.portion)} g`, `serving ${fmt(f.portion)} g`), `P ${f.per100.protein == null ? '?' : fmt(f.per100.protein, 1)}`, `${L('G', 'C')} ${f.per100.carbs == null ? '?' : fmt(f.per100.carbs, 1)}`, `${L('L', 'F')} ${f.per100.fat == null ? '?' : fmt(f.per100.fat, 1)}`].filter(Boolean).join(' · ')}</small></span><span className="v tn">{U.kcal.s(f.per100.energy ?? 0)}</span></div>)}</div>
      {l.length > show && <Btn sm onClick={() => setShow(show + 50)}>{L(`Voir plus (${fmt(l.length - show)})`, `See more (${fmt(l.length - show)})`)}</Btn>}
      {partial > 0 && <p className="small soft">{L('Une valeur absente de la table reste inconnue, elle n’est jamais comptée comme zéro.', 'A value missing from the table stays unknown, it is never counted as zero.')}</p>}
      <div className="row"><Btn className="grow" onClick={() => setRead(null)}>{L('Colonnes', 'Columns')}</Btn><Btn k="p" className="grow" disabled={busy || name.trim().length < 2} onClick={() => { setBusy(true); void onSave(read.foods, name.trim(), source.trim()).then(ok => { setBusy(false); if (ok) onClose() }) }}><FileUp size={18} />{busy ? L('Import en cours…', 'Importing…') : L(`Importer ${fmt(read.foods.length)}`, `Import ${fmt(read.foods.length)}`)}</Btn></div></>}
  </Sheet>
}
/** Into the person's own foods. It joins the past imports, where it can be taken back. */
export function useOwnTable() {
  const { toast } = useUi()
  return async (foods: TableFood[], name: string) => {
    await new Promise(r => setTimeout(r, 30))
    const records = foods.map(f => ({ kind: 'food' as const, id: `imp-f${keyOf(f)}`, data: foodOf(f, getLang(), { source: 'import', from: name }) })), fresh = records.filter(r => !get('food', r.id)), again = records.filter(r => { const old = get('food', r.id); return old && old.source === 'import' && JSON.stringify(old.per100) !== JSON.stringify(r.data.per100) })
    const w = importWrites(fresh, name, get), all: Edit[] = [...w.writes as Edit[], ...again.map(r => ({ ...r, data: { ...get('food', r.id), ...r.data } }))]
    if (!all.length) { toast(L('Ces aliments étaient déjà là', 'These foods were already there')); return true }
    const undo = save(all); toast([fresh.length && L(`${fmt(w.written)} aliments importés`, `${fmt(w.written)} foods imported`), again.length && L(`${fmt(again.length)} mis à jour`, `${fmt(again.length)} updated`)].filter(Boolean).join(', '), undo); return true
  }
}
