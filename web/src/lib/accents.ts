import { L } from './i18n.ts'

type Rgb = [number, number, number]
const rgb = (h: string): Rgb => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) as Rgb, hex = (c: Rgb) => `#${c.map(x => Math.round(x).toString(16).padStart(2, '0')).join('')}`
/** `a` laid over `b`, from 0 to 1. */
export const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v * t + y[i]! * (1 - t)) as Rgb) }
const light = (h: string) => { const [r, g, b] = rgb(h).map(v => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }) as Rgb; return 0.2126 * r + 0.7152 * g + 0.0722 * b }
/** WCAG contrast. Text needs 4.5. */
export const contrast = (a: string, b: string) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p) as [number, number]; return (x + 0.05) / (y + 0.05) }

/** Page colours the accent is read against; the same values as in styles.css, compared by a test. */
export const GROUNDS = { light: { bg: '#eef1f6', card: '#ffffff', sunk: '#e4e9f1' }, dark: { bg: '#0d111c', card: '#171d2d', sunk: '#0a0e17' } } as const
export const ACCENTS: { id: string, name: () => string, light: string, dark: string }[] = [
  { id: 'blue', name: () => L('Bleu', 'Blue'), light: '#1f3fd6', dark: '#93a8ff' }, { id: 'violet', name: () => L('Violet', 'Violet'), light: '#6a2fd0', dark: '#c2a5ff' },
  { id: 'pink', name: () => L('Rose', 'Pink'), light: '#a81b6d', dark: '#ff9ccb' }, { id: 'red', name: () => L('Rouge', 'Red'), light: '#ad241c', dark: '#ff9d94' },
  { id: 'orange', name: () => L('Orange', 'Orange'), light: '#983c00', dark: '#ffac70' }, { id: 'green', name: () => L('Vert', 'Green'), light: '#19663a', dark: '#7fdc9f' },
  { id: 'teal', name: () => L('Turquoise', 'Teal'), light: '#0a626b', dark: '#6fd6dd' }, { id: 'graphite', name: () => L('Graphite', 'Graphite'), light: '#3b4358', dark: '#c3cbdd' },
]
export type Shades = { act: string, onAct: string, actSoft: string }
export function shades(id: string, theme: 'light' | 'dark'): Shades {
  const act = (ACCENTS.find(a => a.id === id) ?? ACCENTS[0]!)[theme]
  return theme === 'light' ? { act, onAct: '#ffffff', actSoft: mix(act, '#ffffff', 0.13) } : { act, onAct: mix(act, '#000000', 0.16), actSoft: mix(act, GROUNDS.dark.card, 0.18) }
}
