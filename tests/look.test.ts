import { readFileSync } from 'node:fs'
import { expect, test, vi } from 'vitest'
vi.stubGlobal('localStorage', { getItem: () => 'en', setItem() {} }); vi.stubGlobal('document', { documentElement: {} })
const { ACCENTS, GROUNDS, contrast, shades } = await import('../web/src/lib/accents.ts')
test('every accent colour can be read in both themes', () => {
  for (const a of ACCENTS) for (const theme of ['light', 'dark'] as const) {
    const s = shades(a.id, theme), at = `${a.id} ${theme}`
    for (const g of Object.values(GROUNDS[theme])) expect(contrast(s.act, g), `${at} as text on ${g}`).toBeGreaterThanOrEqual(4.5)
    expect(contrast(s.onAct, s.act), `${at} button`).toBeGreaterThanOrEqual(4.5); expect(contrast(s.act, s.actSoft), `${at} soft button`).toBeGreaterThanOrEqual(4.5)
  }
})
test('the colours checked are the ones of the stylesheet', () => {
  const css = readFileSync('web/src/styles.css', 'utf8'), [light, dark] = [css.split(':root[data-theme=dark]')[0]!, css.split(':root[data-theme=dark]')[1]!], long = (h: string) => h.length === 4 ? `#${[...h.slice(1)].map(x => x + x).join('')}` : h
  for (const [part, g] of [[light, GROUNDS.light], [dark, GROUNDS.dark]] as const) for (const [k, v] of Object.entries(g)) expect(long(part.match(new RegExp(`--${k}:(#[0-9a-f]+)`))![1]!)).toBe(v)
  expect(light).toContain(`--act:${shades('blue', 'light').act}`); expect(dark).toContain(`--act:${shades('blue', 'dark').act}`)
})
