import { registerPlugin } from '@capacitor/core'
import { native } from './native.ts'

const Share = registerPlugin<{ share(o: { name: string, type: string, data: string }): Promise<void> }>('OpenLifeShare')
/** To the share sheet where there is one, as a download everywhere else. */
export async function giveFile(b: Blob, name: string) {
  if (native) { const data = await new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]!); r.onerror = () => no(r.error); r.readAsDataURL(b) }); return Share.share({ name, type: b.type, data }) }
  const f = new File([b], name, { type: b.type })
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { return await navigator.share({ files: [f] }) } catch (e) { if ((e as Error).name === 'AbortError') return } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}
export const giveText = (name: string, text: string, type: string) => giveFile(new Blob([text], { type }), name)
/** Text of a file as spreadsheets really write it: UTF-8, the UTF-16 of "Unicode text", or the older Windows letters. */
export async function fileText(f: Blob): Promise<string> {
  const b = new Uint8Array(await f.arrayBuffer())
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b)
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b) } catch { return new TextDecoder('windows-1252').decode(b) }
}
