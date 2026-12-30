import wasm from 'zxing-wasm/reader/zxing_reader.wasm?url'
import { prepareZXingModule, readBarcodes as read } from 'zxing-wasm/reader'
// The reader is served by us: nothing is fetched from a third party.
prepareZXingModule({ overrides: { locateFile: (p: string, prefix: string) => p.endsWith('.wasm') ? wasm : prefix + p } })
export async function readBarcodes(img: ImageData): Promise<string | null> {
  const r = await read(img, { formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE'], tryHarder: true, maxNumberOfSymbols: 1 })
  const t = r[0]?.isValid ? r[0].text.replace(/\D/g, '') : ''
  return t.length >= 8 ? t : null
}
