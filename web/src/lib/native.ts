import { Capacitor, registerPlugin } from '@capacitor/core'
export type HealthStatus = { available: boolean, needsUpdate?: boolean, types?: string[], allTypes?: string[], write?: boolean, background?: boolean, history?: boolean, connected?: boolean, lastSync?: number, lastError?: string, /** what may be written about food */ food?: { meals: boolean, water: boolean } }
type Plugin = {
  status(): Promise<HealthStatus>, request(): Promise<HealthStatus>, read(o: { from?: string, to?: string }): Promise<{ days: any[] }>,
  heart(o: { from: string, to: string }): Promise<{ samples: [number, number][], kcal?: number }>, write(o: { workouts: object[], weights: object[] }): Promise<{ written: number }>,
  askFood(): Promise<HealthStatus>, writeFood(o: { meals: object[], waters: object[], goneMeals: string[], goneWaters: string[] }): Promise<{ written: number }>,
  connect(o: { server: string, token: string }): Promise<void>, disconnect(): Promise<void>, openSettings(): Promise<void>,
}
export const native = __MOBILE__ && Capacitor.isNativePlatform()
export const Health = registerPlugin<Plugin>('OpenLifeHealth')
export const buzz = (ms: number | number[] = 12) => { try { navigator.vibrate?.(ms) } catch { /* not allowed */ } }
