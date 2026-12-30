import { shades } from './accents.ts'
const read = (k: string, d: string) => localStorage.getItem(k) ?? d
/** Theme, text size and accent colour of this device. */
export const look = () => ({ theme: read('ol.theme', 'auto'), scale: read('ol.scale', '1'), accent: read('ol.accent', 'blue') })
export function applyLook() {
  const { theme, scale, accent } = look(), dark = theme === 'dark' || (theme === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches), s = shades(accent, dark ? 'dark' : 'light'), root = document.documentElement
  root.dataset.theme = dark ? 'dark' : 'light'; root.style.setProperty('--scale', scale)
  for (const [k, v] of [['--act', s.act], ['--on-act', s.onAct], ['--act-soft', s.actSoft]] as const) if (accent === 'blue') root.style.removeProperty(k); else root.style.setProperty(k, v)
}
export function setLook(c: Partial<ReturnType<typeof look>>) { for (const [k, v] of Object.entries(c)) localStorage.setItem(`ol.${k}`, v); applyLook() }
