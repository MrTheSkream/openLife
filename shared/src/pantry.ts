import type { Pantry } from './schema.ts'

export type PantryLine = { name: string, amount?: string }
const UNIT = 'kg|g|mg|l|cl|ml|dl|lb|lbs|oz', PACK = 'bo[iî]tes?|paquets?|sachets?|pots?|briques?|bouteilles?|barquettes?|tranches?|filets?|cans?|tins?|packs?|packets?|jars?|bags?|bottles?|slices?|fillets?', NUM = '\\d+(?:[.,]\\d+)?'
const after = new RegExp(`^(.*?\\p{L}.*?)(?:\\s*[:(]\\s*|\\s+)((?:x ?${NUM}|${NUM} ?x|${NUM} ?(?:${UNIT}|${PACK})?)(?: (?:x|de|of) ?${NUM} ?(?:${UNIT})?)?)\\s*\\)?$`, 'iu')
const before = new RegExp(`^(${NUM}(?: ?(?:${UNIT}|${PACK}|x))?)\\s+(?:de\\s+|d['’]\\s*|of\\s+)?(\\p{L}.*)$`, 'iu')
/** "6 œufs, riz 1 kg" or one item per line, as people write a list. A comma inside a number stays there. */
export function readPantry(text: string): PantryLine[] {
  return text.split(/\n|;|,(?!\d)/).map(x => x.replace(/^[\s\-*•]+/, '').trim()).filter(Boolean).slice(0, 200).map(x => {
    const b = before.exec(x), a = b ? null : after.exec(x), name = (b?.[2] ?? a?.[1] ?? x).trim(), amount = (b?.[1] ?? a?.[2])?.trim()
    return { name: (name[0]!.toUpperCase() + name.slice(1)).slice(0, 200), ...(amount ? { amount: amount.slice(0, 80) } : {}) }
  })
}
export const samePantry = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()
/** Something bought again goes with what is left of it. */
export const restock = (old: Pantry, more: { amount?: string | undefined }): Pantry => more.amount ? { ...old, amount: (old.amount ? `${old.amount} + ${more.amount}` : more.amount).slice(0, 80) } : old
