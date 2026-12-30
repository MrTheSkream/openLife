import { registerPlugin, type PluginListenerHandle } from '@capacitor/core'
import type { Live, LiveEvent } from '@openlife/shared/live.ts'
import { native } from './native.ts'

export type PhoneStatus = {
  notifications: boolean, lock: { on: boolean, possible: boolean }, watch: { paired: boolean, app: boolean, name?: string },
  arrival: { on: boolean, location: 'no' | 'open' | 'always', places: string[], possible: boolean },
}
export type Glance = { date: string, kcal: number, kcalTarget: number, protein: number, proteinTarget: number, steps: number, stepsTarget: number, workout: string, workoutDone: boolean, energyUnit: string }
type Plugin = {
  status(): Promise<PhoneStatus>, askNotifications(): Promise<PhoneStatus>,
  live(o: { state: string }): Promise<{ shown: boolean }>, liveClear(): Promise<void>, events(): Promise<{ events: LiveEvent[] }>, ack(o: { ids: string[] }): Promise<void>,
  glance(o: Glance): Promise<void>, setLock(o: { on: boolean }): Promise<PhoneStatus>, setArrival(o: { on: boolean }): Promise<PhoneStatus>, place(o: { id: string, name: string }): Promise<PhoneStatus>, forget(o: { id: string }): Promise<PhoneStatus>,
  language(o: { lang: string }): Promise<void>, takeRoute(): Promise<{ route?: string }>, forgetAll(): Promise<void>,
  addListener(e: 'live' | 'route', f: () => void): Promise<PluginListenerHandle>,
}
/** What the Android app adds: workout in the notifications, widget, watch, lock, arrival at the gym. */
export const Phone = registerPlugin<Plugin>('OpenLifePhone')
export const onPhone = <T>(f: () => Promise<T>): Promise<T | null> => native ? f().catch(() => null) : Promise.resolve(null)
export type { Live }
