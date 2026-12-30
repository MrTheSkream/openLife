import { useRef } from 'react'
import { L } from '../lib/i18n.ts'
import { put, remove, useRec } from '../lib/store.ts'
import { Btn, useUi } from './kit.tsx'

/** Cut to a square and made small, so it can live with the records and show offline. */
async function small(f: File): Promise<string> {
  const b = await createImageBitmap(f), s = Math.min(b.width, b.height), c = document.createElement('canvas'); c.width = c.height = 224
  const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, 224, 224); x.drawImage(b, (b.width - s) / 2, (b.height - s) / 2, s, s, 0, 0, 224, 224)
  for (const q of [0.85, 0.7, 0.5]) { const u = c.toDataURL('image/jpeg', q); if (u.length < 58000) return u }
  throw new Error('image')
}
export const Face = ({ image, name, size = 40 }: { image?: string | null | undefined, name: string, size?: number }) => image
  ? <img src={image} alt="" width={size} height={size} style={{ borderRadius: '50%', objectFit: 'cover', flex: 'none' }} />
  : <span aria-hidden="true" style={{ width: size, height: size, borderRadius: '50%', flex: 'none', display: 'grid', placeItems: 'center', background: 'var(--act-soft)', color: 'var(--act)', fontWeight: 700, fontSize: size * 0.42 }}>{(name.trim()[0] ?? '?').toUpperCase()}</span>
export const useAvatar = () => useRec('avatar', 'me')?.image
export function AvatarPicker({ name }: { name: string }) {
  const image = useAvatar(), input = useRef<HTMLInputElement>(null), { toast } = useUi()
  return <div className="row"><Face image={image} name={name} size={72} /><input ref={input} type="file" accept="image/*" hidden onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; try { put('avatar', 'me', { image: await small(f) }) } catch { toast(L('Image non reconnue', 'Image not recognised')) } }} /><div className="row wrap grow"><Btn sm k="t" onClick={() => input.current?.click()}>{image ? L('Changer la photo', 'Change the picture') : L('Ajouter une photo', 'Add a picture')}</Btn>{image && <Btn sm onClick={() => toast(L('Photo retirée', 'Picture removed'), remove('avatar', 'me'))}>{L('Retirer', 'Remove')}</Btn>}</div></div>
}
