import { Camera, Check, Download, ImagePlus, Images, SwitchCamera, Timer, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { DataOf, Rec } from '@openlife/shared/schema.ts'
import { api, isLocal, raw } from '../../lib/api.ts'
import { useToday } from '../../lib/derive.ts'
import { L, dayName, shortDay } from '../../lib/i18n.ts'
import { add, put, remove, useList } from '../../lib/store.ts'
import { Btn, Empty, Field, Icon, Input, Page, Seg, Sheet, useUi } from '../../ui/kit.tsx'
import { Media, cleanImage } from '../health.tsx'
import { ReminderCard } from './reminders.tsx'
import { giveFile } from '../../lib/files.ts'

type View = 'front' | 'side' | 'back'
type Photo = Rec<'photo'>
const viewName = (v: View) => ({ front: L('Face', 'Front'), side: L('Profil', 'Side'), back: L('Dos', 'Back') })[v]
export function PhotosPage() {
  const l = [...useList('photo')].sort((a, b) => a.data.date < b.data.date ? 1 : -1), input = useRef<HTMLInputElement>(null), [view, setView] = useState<View>('front'), today = useToday(), { toast } = useUi(), [cam, setCam] = useState(false), [pick, setPick] = useState<string[] | null>(null), [vs, setVs] = useState<Photo[] | null>(null), [see, setSee] = useState<Photo | null>(null), [busy, setBusy] = useState(false), [cmp, setCmp] = useState(50), mine = l.filter(p => (p.data.view ?? 'front') === view), a = mine.at(-1), z = mine[0]
  const send = async (f: Blob | undefined) => { if (!f || busy) return; setBusy(true); try { const r = await raw('/api/media', { method: 'POST', body: await cleanImage(f as File), headers: { 'content-type': 'image/jpeg' } }); add('photo', { date: today, mediaId: (await r.json()).id, view }); toast(L('Photo enregistrée', 'Photo saved')); setCam(false) } catch { toast(L('Envoi impossible. Vérifie le réseau.', 'Upload failed. Check the network.')) } setBusy(false) }
  if (isLocal()) return <Page title={L('Photos', 'Photos')} parent="/health"><Empty>{L('Les photos demandent un serveur openLife.', 'Photos need an openLife server.')}</Empty></Page>
  const tap = (p: Photo) => pick ? setPick(pick.includes(p.id) ? pick.filter(i => i !== p.id) : pick.length < 9 ? [...pick, p.id] : pick) : setSee(p), chosen = (pick ?? []).flatMap(i => l.find(p => p.id === i) ?? []).sort((x, y) => x.data.date < y.data.date ? -1 : 1)
  return <Page title={L('Photos', 'Photos')} parent="/health" right={<><Icon label={L('Choisir une image', 'Pick an image')} disabled={busy} onClick={() => input.current?.click()}><ImagePlus size={21} /></Icon><Icon label={L('Prendre une photo', 'Take a photo')} onClick={() => setCam(true)}><Camera size={22} /></Icon></>}><input ref={input} type="file" accept="image/*" hidden onChange={e => { void send(e.target.files?.[0]); e.target.value = '' }} />
    <Seg label={L('Vue', 'View')} value={view} onValue={setView} options={(['front', 'side', 'back'] as const).map(v => [v, viewName(v)])} />
    {pick ? <section className="card stack" style={{ position: 'sticky', top: '.5rem', zIndex: 2 }}><p>{L(`Touche de 2 à 9 photos, de toutes les vues si tu veux. ${pick.length} choisie${pick.length > 1 ? 's' : ''}.`, `Tap 2 to 9 photos, from any view. ${pick.length} picked.`)}</p><div className="row"><Btn className="grow" onClick={() => setPick(null)}>{L('Annuler', 'Cancel')}</Btn><Btn k="p" className="grow" disabled={pick.length < 2} onClick={() => setVs(chosen)}>{L('Comparer', 'Compare')}</Btn></div></section> : l.length > 1 && <Btn onClick={() => setPick([])}><Images size={18} />{L('Comparer plusieurs photos', 'Compare several photos')}</Btn>}
    {!pick && a && z && a !== z && <section className="card stack"><h2>{shortDay(a.data.date)} → {shortDay(z.data.date)}</h2><div style={{ position: 'relative', aspectRatio: '3/4', borderRadius: '1rem', overflow: 'hidden' }}><Media id={a.data.mediaId} alt={L('Avant', 'Before')} /><div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${cmp}%)` }}><Media id={z.data.mediaId} alt={L('Après', 'After')} /></div></div><input type="range" min="0" max="100" value={cmp} aria-label={L('Comparer', 'Compare')} onChange={e => setCmp(+e.target.value)} style={{ height: '2.5rem' }} /></section>}
    {mine.length ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '.5rem' }}>{mine.map(p => { const n = pick?.indexOf(p.id) ?? -1; return <button key={p.id} type="button" className="pic" aria-pressed={pick ? n >= 0 : undefined} aria-label={`${dayName(p.data.date)}, ${viewName(view)}`} onClick={() => tap(p)}><Media id={p.data.mediaId} alt="" />{n >= 0 && <span className="n"><Check size={16} strokeWidth={3} /></span>}<span className="small b" style={{ position: 'absolute', left: 6, bottom: 4, color: '#fff', textShadow: '0 1px 4px #000' }}>{shortDay(p.data.date)}</span></button> })}</div> : <Empty action={<Btn k="p" onClick={() => setCam(true)}><Camera size={18} />{L('Prendre une photo', 'Take a photo')}</Btn>}>{L('Même lumière, même distance, une fois toutes les 2 semaines : c’est ce qui se compare le mieux.', 'Same light, same distance, every 2 weeks: that compares best.')}</Empty>}
    <ReminderCard k="photo" />
    {cam && <CameraView ghost={z} view={view} busy={busy} onShot={b => void send(b)} onClose={() => setCam(false)} onFile={() => input.current?.click()} />}{vs && <Versus l={vs} onClose={() => { setVs(null); setPick(null) }} />}{see && <PhotoSheet photo={see} onClose={() => setSee(null)} />}</Page>
}
function PhotoSheet({ photo, onClose }: { photo: Photo, onClose: () => void }) {
  const [d, setD] = useState<DataOf<'photo'>>(photo.data), { ask, toast } = useUi(), today = useToday()
  const drop = async () => { onClose(); if (await ask({ title: L('Supprimer cette photo ?', 'Delete this photo?'), text: shortDay(photo.data.date), ok: L('Supprimer', 'Delete'), danger: true })) { remove('photo', photo.id); void api(`/api/media/${photo.data.mediaId}`, undefined, { method: 'DELETE' }).catch(() => {}); toast(L('Supprimée', 'Deleted')) } }
  return <Sheet title={dayName(photo.data.date)} onClose={onClose}><div style={{ borderRadius: '1rem', overflow: 'hidden', aspectRatio: '3/4', maxHeight: '55dvh', justifySelf: 'center' }}><Media id={photo.data.mediaId} alt={dayName(photo.data.date)} /></div><Field label={L('Jour', 'Day')}><Input type="date" max={today} value={d.date} onChange={e => e.target.value && setD({ ...d, date: e.target.value })} /></Field><Seg label={L('Vue', 'View')} value={d.view ?? 'front'} onValue={view => setD({ ...d, view })} options={(['front', 'side', 'back'] as const).map(v => [v, viewName(v)])} /><Field label={L('Note', 'Note')}><Input value={d.note ?? ''} onChange={e => setD({ ...d, note: e.target.value })} /></Field><Btn k="p" wide onClick={() => { put('photo', photo.id, d); onClose() }}>{L('Enregistrer', 'Save')}</Btn><Btn k="d" onClick={() => void drop()}><Trash2 size={18} />{L('Supprimer', 'Delete')}</Btn></Sheet>
}
const columns = (n: number) => n <= 3 ? n : n === 4 ? 2 : 3
function Versus({ l, onClose }: { l: Photo[], onClose: () => void }) {
  const n = columns(l.length), [busy, setBusy] = useState(false), { toast } = useUi()
  const file = async () => {
    setBusy(true)
    try {
      const w = 540, h = 720, c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = w * n; c.height = h * Math.ceil(l.length / n); g.fillStyle = '#0d111c'; g.fillRect(0, 0, c.width, c.height)
      for (const [i, p] of l.entries()) { const b = await createImageBitmap(await raw(`/api/media/${p.data.mediaId}`).then(r => r.blob())), k = Math.max(w / b.width, h / b.height), x = i % n * w, y = Math.floor(i / n) * h; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(b, x + (w - b.width * k) / 2, y + (h - b.height * k) / 2, b.width * k, b.height * k); g.restore(); g.fillStyle = '#fff'; g.shadowColor = '#000'; g.shadowBlur = 12; g.font = `650 34px 'Figtree Variable',sans-serif`; g.fillText(dayName(p.data.date, { day: 'numeric', month: 'short', year: 'numeric' }), x + 20, y + h - 24); g.shadowBlur = 0 }
      await giveFile(await new Promise<Blob>((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('image')), 'image/jpeg', 0.9)), 'openlife-photos.jpg')
    } catch { toast(L('Image impossible à créer', 'Could not create the image')) }
    setBusy(false)
  }
  return <Sheet title={L('Comparaison', 'Comparison')} onClose={onClose}><div className="vs" style={{ gridTemplateColumns: `repeat(${n},1fr)` }}>{l.map(p => <figure key={p.id}><Media id={p.data.mediaId} alt={dayName(p.data.date)} /><figcaption>{dayName(p.data.date, { day: 'numeric', month: 'short', year: '2-digit' })}</figcaption></figure>)}</div><Btn k="p" wide disabled={busy} onClick={() => void file()}><Download size={18} />{L('Enregistrer ou partager l’image', 'Save or share the image')}</Btn></Sheet>
}
/** The last photo of the same view lies faintly on top, to stand in the same place. Nothing is recorded but the shot. */
function CameraView({ ghost, view, busy, onShot, onClose, onFile }: { ghost: Photo | undefined, view: View, busy: boolean, onShot: (b: Blob) => void, onClose: () => void, onFile: () => void }) {
  const video = useRef<HTMLVideoElement>(null), [face, setFace] = useState<'user' | 'environment'>('user'), [bad, setBad] = useState(false), [faint, setFaint] = useState(30), [wait, setWait] = useState(0), [count, setCount] = useState(0), [shot, setShot] = useState<{ blob: Blob, url: string } | null>(null), alive = useRef(true)
  useEffect(() => { alive.current = true; const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }; addEventListener('keydown', key); return () => { alive.current = false; removeEventListener('keydown', key) } }, [])
  useEffect(() => {
    let stream: MediaStream | null = null, off = false; setBad(false)
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: face, width: { ideal: 1600 }, height: { ideal: 1200 } } }).then(s => { if (off) return s.getTracks().forEach(t => t.stop()); stream = s; if (video.current) { video.current.srcObject = s; void video.current.play().catch(() => {}) } }, () => setBad(true)) ?? setBad(true)
    return () => { off = true; stream?.getTracks().forEach(t => t.stop()) }
  }, [face])
  useEffect(() => () => { if (shot) URL.revokeObjectURL(shot.url) }, [shot])
  // Saved the way others see you: the mirror is only for standing in front of it.
  const grab = () => { const v = video.current; if (!v?.videoWidth || !alive.current) return; const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d')!.drawImage(v, 0, 0); c.toBlob(b => b && setShot({ blob: b, url: URL.createObjectURL(b) }), 'image/jpeg', 0.92) }
  const press = () => { if (!wait) return grab(); let n = wait; setCount(n); const i = setInterval(() => { if (!alive.current) return clearInterval(i); setCount(--n); if (n <= 0) { clearInterval(i); grab() } }, 1000) }
  const flip = face === 'user' ? { transform: 'scaleX(-1)' } : undefined
  return createPortal(<div className="cam" role="dialog" aria-modal="true" aria-label={L('Appareil photo', 'Camera')}><div className="row" style={{ padding: 'calc(var(--st) + .4rem) .5rem .2rem' }}><Icon label={L('Fermer', 'Close')} onClick={onClose}><X /></Icon><span className="grow b" style={{ textAlign: 'center' }}>{viewName(view)}</span>{!shot && !bad ? <Icon label={L('Changer de caméra', 'Switch camera')} onClick={() => setFace(face === 'user' ? 'environment' : 'user')}><SwitchCamera /></Icon> : <span className="ib" />}</div>
    <div className="view">{bad ? <div style={{ display: 'grid', placeContent: 'center', justifyItems: 'center', gap: '1rem', padding: '2rem', textAlign: 'center' }}><p>{L('L’appareil photo n’est pas disponible. Autorise-le dans ton navigateur, ou choisis une image.', 'The camera is not available. Allow it in your browser, or pick an image.')}</p><Btn k="p" onClick={() => { onClose(); onFile() }}>{L('Choisir une image', 'Pick an image')}</Btn></div> : <><video ref={video} playsInline muted style={flip} />{shot && <img src={shot.url} alt={L('Photo prise', 'Photo taken')} style={{ background: '#000' }} />}{ghost && !shot && faint > 0 && <div className="ghost" style={{ opacity: faint / 100, ...flip }} aria-hidden><GhostImage id={ghost.data.mediaId} /></div>}{count > 0 && <div className="count">{count}</div>}</>}</div>
    {!bad && <div className="bar2">{shot ? <div className="row"><Btn className="grow" disabled={busy} onClick={() => setShot(null)}>{L('Recommencer', 'Retake')}</Btn><Btn className="grow" k="p" disabled={busy} onClick={() => onShot(shot.blob)}>{busy ? L('Enregistrement…', 'Saving…') : L('Garder', 'Keep')}</Btn></div> : <>{ghost && <label className="row small"><span>{L(`Calque du ${shortDay(ghost.data.date)}`, `Overlay from ${shortDay(ghost.data.date)}`)}</span><input className="grow" type="range" min="0" max="70" value={faint} onChange={e => setFaint(+e.target.value)} style={{ height: '2.5rem' }} /></label>}<div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center' }}><button type="button" className="row small b" style={{ minHeight: '2.75rem' }} onClick={() => setWait(wait === 0 ? 3 : wait === 3 ? 10 : 0)} aria-label={L('Retardateur', 'Timer')}><Timer size={20} />{wait ? `${wait} s` : L('Sans délai', 'No delay')}</button><button type="button" className="shut" disabled={count > 0} aria-label={L('Prendre la photo', 'Take the photo')} onClick={press} /><span /></div></>}</div>}</div>, document.body)
}
/** Same frame as the live picture: the whole image, never cropped. */
function GhostImage({ id }: { id: string }) {
  const [u, setU] = useState('')
  useEffect(() => { let x = ''; raw(`/api/media/${id}`).then(r => r.blob()).then(b => setU(x = URL.createObjectURL(b)), () => {}); return () => { if (x) URL.revokeObjectURL(x) } }, [id])
  return u ? <img src={u} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : null
}
