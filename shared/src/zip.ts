export type ZipEntry = { name: string, size: number, stream: () => Promise<ReadableStream<Uint8Array>> }
/**
 * Lists a zip and opens its files one by one, straight from the file on disk: an Apple Health export of several
 * gigabytes never has to fit in memory. Reads stored and deflated files, with the 64-bit sizes big archives use.
 */
export async function zipEntries(file: Blob): Promise<ZipEntry[] | null> {
  const view = async (from: number, to: number) => new DataView(await file.slice(from, to).arrayBuffer()), magic = await view(0, 4)
  if (magic.byteLength < 4 || magic.getUint32(0, true) !== 0x04034b50) return null
  const tailAt = Math.max(0, file.size - 65557), tail = await view(tailAt, file.size); let e = tail.byteLength - 22
  while (e >= 0 && tail.getUint32(e, true) !== 0x06054b50) e--
  if (e < 0) return null
  let count = tail.getUint16(e + 10, true), size = tail.getUint32(e + 12, true), at = tail.getUint32(e + 16, true)
  if ((at === 0xffffffff || count === 0xffff || size === 0xffffffff) && e >= 20 && tail.getUint32(e - 20, true) === 0x07064b50) { const z = await view(Number(tail.getBigUint64(e - 12, true)), Number(tail.getBigUint64(e - 12, true)) + 56); count = Number(z.getBigUint64(32, true)); size = Number(z.getBigUint64(40, true)); at = Number(z.getBigUint64(48, true)) }
  const dir = await view(at, at + size), out: ZipEntry[] = []
  for (let p = 0, i = 0; i < count && p + 46 <= dir.byteLength && dir.getUint32(p, true) === 0x02014b50; i++) {
    const method = dir.getUint16(p + 10, true), nameLen = dir.getUint16(p + 28, true), extra = dir.getUint16(p + 30, true), note = dir.getUint16(p + 32, true)
    let packed = dir.getUint32(p + 20, true), full = dir.getUint32(p + 24, true), head = dir.getUint32(p + 42, true)
    const name = new TextDecoder().decode(new Uint8Array(dir.buffer, dir.byteOffset + p + 46, nameLen))
    for (let x = p + 46 + nameLen, end = x + extra; x + 4 <= end; x += 4 + dir.getUint16(x + 2, true)) if (dir.getUint16(x, true) === 1) { let y = x + 4; if (full === 0xffffffff) { full = Number(dir.getBigUint64(y, true)); y += 8 } if (packed === 0xffffffff) { packed = Number(dir.getBigUint64(y, true)); y += 8 } if (head === 0xffffffff) head = Number(dir.getBigUint64(y, true)) }
    p += 46 + nameLen + extra + note
    if (name.endsWith('/') || (method !== 0 && method !== 8)) continue
    out.push({ name, size: full, stream: async () => { const h = await view(head, head + 30), from = head + 30 + h.getUint16(26, true) + h.getUint16(28, true), s = file.slice(from, from + packed).stream() as ReadableStream<Uint8Array>; return method === 8 ? s.pipeThrough(new DecompressionStream('deflate-raw') as unknown as ReadableWritablePair<Uint8Array, Uint8Array>) : s } })
  }
  return out
}
