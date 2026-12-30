import { ArrowDown, ArrowUp } from 'lucide-react'
import { moduleOn, setProfile, useProfile } from '../lib/derive.ts'
import { CARDS, TILES, USUAL_TILES, cardsOf, saveCards, tilesOf } from '../lib/day.ts'
import { L } from '../lib/i18n.ts'
import { Btn, Chip, Icon, Page, Switch } from '../ui/kit.tsx'

/** Which cards the day screen shows, in which order, and its extra tiles. */
export function DayScreenPage() {
  const p = useProfile(), cards = cardsOf(p).filter(c => { const m = CARDS.find(k => k.id === c.id)!.module; return !m || moduleOn(p, m) }), all = cardsOf(p), tiles = tilesOf(p), nameOf = (id: string) => CARDS.find(k => k.id === id)!.name()
  const set = (l: typeof all) => setProfile({ cards: saveCards(l) })
  /** Moves past hidden modules too, so one tap always changes what is seen. */
  const move = (i: number, by: 1 | -1) => { const a = all.findIndex(c => c.id === cards[i]!.id), z = all.findIndex(c => c.id === cards[i + by]!.id), l = [...all], [x] = l.splice(a, 1); l.splice(z, 0, x!); set(l) }
  return <Page title={L('Mon écran du jour', 'My day screen')} parent="/settings"><p className="soft">{L('Choisis ce que tu vois et dans quel ordre.', 'Choose what you see and in which order.')}</p>
    <div className="list">{cards.map((c, i) => <div className="item" key={c.id}><span className="t" style={c.on ? undefined : { opacity: .55 }}>{nameOf(c.id)}</span><Icon label={`${L('Monter', 'Move up')} ${nameOf(c.id)}`} disabled={!i} style={i ? undefined : { opacity: .3 }} onClick={() => move(i, -1)}><ArrowUp size={19} /></Icon><Icon label={`${L('Descendre', 'Move down')} ${nameOf(c.id)}`} disabled={i === cards.length - 1} style={i < cards.length - 1 ? undefined : { opacity: .3 }} onClick={() => move(i, 1)}><ArrowDown size={19} /></Icon><Switch label={nameOf(c.id)} on={c.on} onChange={on => set(all.map(x => x.id === c.id ? { ...x, on } : x))} /></div>)}</div>
    <h2 className="sec">{L('Tuiles', 'Tiles')}</h2><p className="soft">{L('Dans l’ordre où tu les choisis.', 'In the order you pick them.')}</p><div className="chips">{TILES.map(t => { const at = tiles.indexOf(t.id); return <Chip key={t.id} on={at >= 0} onClick={() => setProfile({ tiles: at >= 0 ? tiles.filter(x => x !== t.id) : [...tiles, t.id] })}>{at >= 0 ? `${at + 1}. ` : ''}{t.name()}</Chip> })}</div>
    <div className="list"><div className="item"><span className="t">{L('Affichage compact', 'Compact layout')}<small>{L('Moins d’espace entre les lignes', 'Less space between lines')}</small></span><Switch label={L('Affichage compact', 'Compact layout')} on={!!p.compact} onChange={compact => setProfile({ compact })} /></div><div className="item"><span className="t">{L('Compter café, thé et jus dans l’eau', 'Count coffee, tea and juice as water')}<small>{L('Jamais les boissons alcoolisées', 'Never alcoholic drinks')}</small></span><Switch label={L('Compter les boissons dans l’eau', 'Count drinks as water')} on={!!p.waterFromDrinks} onChange={waterFromDrinks => setProfile({ waterFromDrinks })} /></div></div>
    {(p.cards || p.tiles || p.compact) && <Btn onClick={() => setProfile({ cards: undefined, tiles: undefined, compact: undefined })}>{L('Revenir à l’écran d’origine', 'Back to the original screen')}</Btn>}{tiles.join() !== USUAL_TILES.join() && !tiles.length && <p className="small soft">{L('Sans tuile choisie, la rangée disparaît.', 'With no tile chosen, the row disappears.')}</p>}</Page>
}
