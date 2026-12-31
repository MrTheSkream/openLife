import { useEffect, useState } from 'react'
import { registerPlugin, type PluginListenerHandle } from '@capacitor/core'
import { native } from './native.ts'

export type StrapStatus = { possible: boolean, on: boolean, allowed: boolean, linked: boolean, name?: string, bpm?: number }
export type Pulse = { linked: boolean, bpm?: number }
type Plugin = {
  strap(): Promise<StrapStatus>, strapSearch(): Promise<StrapStatus>, strapPick(o: { address: string, name: string }): Promise<StrapStatus>, strapLink(o: { on: boolean }): Promise<StrapStatus>, strapForget(): Promise<StrapStatus>, strapPeak(o: { at: number }): Promise<{ bpm?: number }>,
  addListener(e: 'pulse', f: (p: Pulse) => void): Promise<PluginListenerHandle>, addListener(e: 'strapFound', f: (s: { address: string, name: string }) => void): Promise<PluginListenerHandle>, addListener(e: 'strapOver', f: () => void): Promise<PluginListenerHandle>,
}
/** A heart-rate strap over Bluetooth, in the Android app. */
export const Strap = registerPlugin<Plugin>('OpenLifePhone')
/** The pulse right now, or null without a strap in reach. */
export function usePulse(): number | null {
  const [p, set] = useState<{ bpm: number, at: number } | null>(null)
  useEffect(() => {
    if (!native) return
    let off = () => {}, gone = false; void Strap.addListener('pulse', x => set(x.linked && x.bpm ? { bpm: x.bpm, at: Date.now() } : null)).then(h => { if (gone) void h.remove(); else off = () => void h.remove() })
    // A strap taken off goes silent: the last number must not stay on screen.
    const i = setInterval(() => set(x => x && Date.now() - x.at > 9000 ? null : x), 3000)
    return () => { gone = true; off(); clearInterval(i) }
  }, [])
  return p?.bpm ?? null
}
/** The highest pulse of a set that ended at this instant. */
export const pulseAt = async (at: number): Promise<number | null> => native ? (await Strap.strapPeak({ at }).catch(() => ({ bpm: undefined }))).bpm ?? null : null
