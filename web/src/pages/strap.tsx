import { HeartPulse } from 'lucide-react'
import { useEffect, useState } from 'react'
import { L } from '../lib/i18n.ts'
import { Strap, usePulse, type StrapStatus } from '../lib/strap.ts'
import { Btn, Item, useUi } from '../ui/kit.tsx'

/** Finds a heart-rate strap, shows that it works, and lets go of it. */
export function StrapCard() {
  const [st, setSt] = useState<StrapStatus | null>(null), [found, setFound] = useState<{ address: string, name: string }[] | null>(null), [busy, setBusy] = useState(false), bpm = usePulse(), { toast } = useUi()
  useEffect(() => {
    const off: (() => void)[] = []; let gone = false; const keep = (h: { remove(): Promise<void> }) => { if (gone) void h.remove(); else off.push(() => void h.remove()) }
    void Strap.strap().then(s => { setSt(s); if (s.name && s.allowed) void Strap.strapLink({ on: true }) }, () => {})
    void Strap.addListener('strapFound', s => setFound(l => [...(l ?? []).filter(x => x.address !== s.address), s])).then(keep); void Strap.addListener('strapOver', () => setBusy(false)).then(keep)
    return () => { gone = true; off.forEach(f => f()); void Strap.strapLink({ on: false }).catch(() => {}) }
  }, [])
  if (!st?.possible) return null
  const search = () => { setFound([]); setBusy(true); void Strap.strapSearch().then(setSt, e => { setBusy(false); setFound(null); const c = (e as { code?: string }).code; toast(c === 'permission' ? L('Autorisation refusée. Tu peux la donner dans les réglages Android.', 'Permission refused. You can give it in Android settings.') : L('Allume d’abord le Bluetooth.', 'Switch Bluetooth on first.')) }) }
  return <section className="card stack"><h2 className="row" style={{ margin: 0 }}><HeartPulse size={21} />{L('Ceinture cardio', 'Heart-rate strap')}</h2>
    <p className="soft">{L('Ton pouls pendant la séance, sans montre. Marche avec les ceintures et brassards Bluetooth, et les montres qui diffusent leur pouls.', 'Your pulse during the workout, without a watch. Works with Bluetooth straps and armbands, and watches that broadcast their pulse.')}</p>
    {st.name ? <><div className="row between"><span className="grow b">{st.name}</span>{bpm ? <span className="num" style={{ fontSize: '1.6rem', color: 'var(--heart)' }}>{bpm} <small>bpm</small></span> : <span className="soft small">{L('Mets-la, elle se connecte seule', 'Put it on, it connects by itself')}</span>}</div><Btn onClick={() => void Strap.strapForget().then(s => { setSt(s); setFound(null) })}>{L('Oublier cette ceinture', 'Forget this strap')}</Btn></>
      : <>{found && <div className="list" style={{ background: 'var(--bg)', boxShadow: 'none' }}>{found.map(f => <Item key={f.address} title={f.name} onClick={() => void Strap.strapPick(f).then(s => { setSt(s); setBusy(false) })} chevron />)}</div>}{found && !found.length && <p className="soft">{busy ? L('Je cherche… Mets la ceinture : elle ne s’allume que sur la peau.', 'Searching… Put the strap on: it only switches on against the skin.') : L('Rien trouvé. Humidifie les capteurs, approche le téléphone, et ferme les autres apps reliées à la ceinture.', 'Nothing found. Wet the sensors, bring the phone closer, and close other apps linked to the strap.')}</p>}<Btn k="t" disabled={busy} onClick={search}>{busy ? L('Recherche…', 'Searching…') : L('Chercher ma ceinture', 'Look for my strap')}</Btn></>}</section>
}
