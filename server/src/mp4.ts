/**
 * Phones write the place, the date and the model inside a video. In MP4 files these live in `udta` and `meta`
 * boxes of the header; they are renamed to `free` (players skip it) and blanked, so nothing moves in the file.
 */
export function cleanMp4(b: Buffer): Buffer {
  const holds = new Set(['moov', 'trak', 'mdia', 'minf', 'stbl', 'edts', 'moof', 'traf'])
  const walk = (from: number, to: number, depth: number) => {
    let at = from
    while (at + 8 <= to) {
      let size = b.readUInt32BE(at), head = 8; const type = b.toString('latin1', at + 4, at + 8)
      if (size === 1) { if (at + 16 > to) return; const n = b.readBigUInt64BE(at + 8); if (n > BigInt(to - at)) return; size = Number(n); head = 16 } else if (size === 0) size = to - at
      if (size < head || at + size > to) return
      if (type === 'udta' || type === 'meta' || type === 'uuid') { b.write('free', at + 4, 'latin1'); b.fill(0, at + head, at + size) }
      else if (holds.has(type) && depth < 8) walk(at + head, at + size, depth + 1)
      // Recording date and time of the film and of each track.
      else if (type === 'mvhd' || type === 'tkhd' || type === 'mdhd') { const v = b[at + head]; b.fill(0, at + head + 4, Math.min(at + size, at + head + (v === 1 ? 20 : 12))) }
      at += size
    }
  }
  walk(0, b.length, 0)
  return b
}
