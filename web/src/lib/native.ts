import { Capacitor, registerPlugin } from '@capacitor/core'
export type HealthStatus = { available: boolean, needsUpdate?: boolean, types?: string[], allTypes?: string[], background?: boolean, history?: boolean, connected?: boolean, lastSync?: number, lastError?: string }
type Plugin = {
  status(): Promise<HealthStatus>, request(): Promise<HealthStatus>, read(o: { from?: string, to?: string }): Promise<{ days: any[] }>,
  connect(o: { server: string, token: string }): Promise<void>, disconnect(): Promise<void>, openSettings(): Promise<void>,
}
export const native = __MOBILE__ && Capacitor.isNativePlatform()
export const Health = registerPlugin<Plugin>('OpenLifeHealth')
export const buzz = (ms: number | number[] = 12) => { try { navigator.vibrate?.(ms) } catch { /* not allowed */ } }
