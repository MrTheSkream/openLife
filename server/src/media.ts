/** What a file really is, from its first bytes. Anything else is refused. */
const SNIFF: [string, (b: Buffer) => boolean][] = [['image/jpeg', b => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff], ['image/png', b => b.subarray(1, 4).toString() === 'PNG'], ['image/webp', b => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP'], ['image/gif', b => b.subarray(0, 4).toString() === 'GIF8'], ['video/mp4', b => b.subarray(4, 8).toString() === 'ftyp'], ['video/webm', b => b.readUInt32BE(0) === 0x1a45dfa3]]
export const mediaType = (b: Buffer): string | undefined => b.length > 16 ? SNIFF.find(([, f]) => f(b))?.[0] : undefined
export const MEDIA_MAX = 25 * 1024 * 1024, MEDIA_QUOTA = 1024 ** 3
