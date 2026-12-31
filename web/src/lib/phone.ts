import { registerPlugin, type PluginListenerHandle } from '@capacitor/core'
import type { Glance } from '@openlife/shared/glance.ts'
import type { Live, LiveEvent } from '@openlife/shared/live.ts'
import { native } from './native.ts'

export type PhoneStatus = {
  notifications: boolean, lock: { on: boolean, possible: boolean }, watch: { paired: boolean, app: boolean, name?: string },
  arrival: { on: boolean, location: 'no' | 'open' | 'always', places: string[], possible: boolean },
}
export type WidgetKind = 'day' | 'workout' | 'water' | 'week' | 'weight' | 'quick'
type Plugin = {
  status(): Promise<PhoneStatus>, askNotifications(): Promise<PhoneStatus>,
  live(o: { state: string }): Promise<{ shown: boolean }>, liveClear(): Promise<void>, events(): Promise<{ events: LiveEvent[] }>, ack(o: { ids: string[] }): Promise<void>,
  glance(o: Glance): Promise<void>, waterTaken(): Promise<{ list: { id: string, key: string, date: string, ml: number, time: string, gone?: boolean }[] }>, waterFiled(o: { keys: string[] }): Promise<void>, pinWidget(o: { kind: WidgetKind }): Promise<{ asked: boolean }>, setLock(o: { on: boolean }): Promise<PhoneStatus>, setArrival(o: { on: boolean }): Promise<PhoneStatus>, place(o: { id: string, name: string }): Promise<PhoneStatus>, forget(o: { id: string }): Promise<PhoneStatus>,
  language(o: { lang: string }): Promise<void>, takeRoute(): Promise<{ route?: string }>, forgetAll(): Promise<void>,
  addListener(e: 'live' | 'route' | 'water', f: () => void): Promise<PluginListenerHandle>,
}
/** What the Android app adds: workout in the notifications, widget, watch, lock, arrival at the gym. */
export const Phone = registerPlugin<Plugin>('OpenLifePhone')
export const onPhone = <T>(f: () => Promise<T>): Promise<T | null> => native ? f().catch(() => null) : Promise.resolve(null)
export type { Live }
