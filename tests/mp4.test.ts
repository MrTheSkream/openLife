import { expect, test } from 'vitest'
import { cleanMp4 } from '../server/src/mp4.ts'
const box = (t: string, ...c: Buffer[]) => { const d = Buffer.concat(c), h = Buffer.alloc(8); h.writeUInt32BE(d.length + 8); h.write(t, 4, 'latin1'); return Buffer.concat([h, d]) }
test('a film keeps its picture and loses its place and date', () => {
  const place = Buffer.from('+48.1173-001.6778/'), mvhd = Buffer.alloc(20, 7); mvhd[0] = 0
  const film = Buffer.concat([box('ftyp', Buffer.from('isom')), box('moov', box('mvhd', mvhd), box('trak', box('meta', place)), box('udta', box('©xyz', place))), box('mdat', Buffer.from('PICTURES udta'))])
  const n = film.length, c = cleanMp4(Buffer.from(film)); expect(c.length).toBe(n); expect(c.includes(place)).toBe(false); expect(c.includes('PICTURES udta')).toBe(true); expect(c.includes(box('mvhd', mvhd))).toBe(false)
  const at = c.indexOf('mvhd') + 4; expect([...c.subarray(at, at + 14)]).toEqual([0, 7, 7, 7, 0, 0, 0, 0, 0, 0, 0, 0, 7, 7])
})
test('a broken file never hangs or throws', () => { for (const b of [Buffer.alloc(3), Buffer.from('ffffffff6d6f6f76', 'hex'), Buffer.from('000000016d6f6f76ffffffffffffffff', 'hex'), Buffer.alloc(64)]) expect(() => cleanMp4(b)).not.toThrow() })
