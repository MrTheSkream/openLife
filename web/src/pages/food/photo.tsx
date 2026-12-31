import { Camera, ImagePlus, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { api, isLocal, raw } from '../../lib/api.ts'
import { L } from '../../lib/i18n.ts'
import { list } from '../../lib/store.ts'
import { Btn, useUi } from '../../ui/kit.tsx'
import { cleanImage } from '../health.tsx'

const loaded = new Map<string, string>()
function useMedia(id: string | undefined): string | undefined {
  const [url, setUrl] = useState(id && loaded.get(id))
  useEffect(() => { let on = true; setUrl(id && loaded.get(id)); if (id && !loaded.has(id)) raw(`/api/media/${id}`).then(async r => { const u = URL.createObjectURL(await r.blob()); loaded.set(id, u); if (on) setUrl(u) }).catch(() => {}); return () => { on = false } }, [id])
  return url || undefined
}
/** A small square in a list, nothing when there is no photo. */
export function Thumb({ id, size = 52 }: { id: string | undefined, size?: number }) { const url = useMedia(id); return id ? <span style={{ width: size, height: size, flex: 'none', borderRadius: '.8rem', overflow: 'hidden', background: 'var(--line)' }}>{url && <img src={url} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}</span> : null }
/** Deletes a photo from the server, unless another recipe shows it too: a copy keeps the photo of the first. */
export const dropPhoto = (id: string | undefined, but: string) => { if (id && !list('recipe').some(r => r.id !== but && r.data.mediaId === id)) void api(`/api/media/${id}`, undefined, { method: 'DELETE' }).catch(() => {}) }
/** The photo of a dish. It is sent at once and joins the recipe when that is saved. */
export function DishPhoto({ id, name, onChange }: { id: string | undefined, name: string, onChange: (id: string | undefined) => void }) {
  const url = useMedia(id), input = useRef<HTMLInputElement>(null), [busy, setBusy] = useState(false), { toast } = useUi()
  if (isLocal()) return null
  const send = async (f: File | undefined) => { if (!f) return; setBusy(true); try { const r = await raw('/api/media', { method: 'POST', body: await cleanImage(f, 1200), headers: { 'content-type': 'image/jpeg' } }), j = await r.json() as { id: string }; onChange(j.id) } catch { toast(L('Envoi impossible. Vérifie le réseau.', 'Upload failed. Check the network.')) } setBusy(false) }
  return <><input ref={input} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; void send(f) }} />
    {id ? <figure style={{ margin: 0, position: 'relative' }}>{url ? <img src={url} alt={name || L('Photo du plat', 'Photo of the dish')} style={{ width: '100%', maxHeight: '16rem', objectFit: 'cover', borderRadius: '1.4rem', display: 'block' }} /> : <div style={{ height: '12rem', borderRadius: '1.4rem', background: 'var(--line)' }} />}<div className="row" style={{ marginTop: '.5rem' }}><Btn sm disabled={busy} onClick={() => input.current?.click()}><Camera size={17} />{L('Changer la photo', 'Change the photo')}</Btn><Btn sm onClick={() => onChange(undefined)}><Trash2 size={17} />{L('Retirer', 'Remove')}</Btn></div></figure>
      : <Btn disabled={busy} onClick={() => input.current?.click()}><ImagePlus size={18} />{busy ? L('Envoi…', 'Uploading…') : L('Ajouter une photo', 'Add a photo')}</Btn>}</>
}
