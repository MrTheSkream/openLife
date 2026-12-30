import { Bell } from 'lucide-react'
import { MEASURE_REMINDERS, dueDates, reminderOf, type MeasureReminder } from '@openlife/shared/recap.ts'
import { setProfile, useProfile, useToday } from '../../lib/derive.ts'
import { L, dayName } from '../../lib/i18n.ts'
import { native } from '../../lib/native.ts'
import { lastMeasured, planReminders } from '../../lib/reminders.ts'
import { useList } from '../../lib/store.ts'
import { Field, Page, Stepper, Switch, useUi } from '../../ui/kit.tsx'

export const reminderName = (k: MeasureReminder) => ({ measure: L('Me mesurer', 'Take my measurements'), photo: L('Prendre une photo', 'Take a photo'), pressure: L('Prendre ma tension', 'Take my blood pressure') })[k]
/** A reminder that counts from the last measure: measuring early moves the next one. */
export function ReminderCard({ k }: { k: MeasureReminder }) {
  const p = useProfile(), today = useToday(), { toast } = useUi(), r = reminderOf(p, k), list = useList(k === 'measure' ? 'measurement' : k), next = dueDates(lastMeasured(k), r.everyDays, today)[0]!
  const set = async (c: Partial<typeof r>) => { const reminders = { ...p.reminders, [k]: { ...r, ...c } }; setProfile({ reminders }); if (native && !await planReminders({ ...p, reminders }, true)) toast(L('Autorise les notifications dans les réglages Android', 'Allow notifications in Android settings')) }
  void list
  return <section className="card stack"><div className="row"><Bell size={19} /><span className="grow b">{reminderName(k)}</span><Switch label={reminderName(k)} on={r.on} onChange={on => void set({ on })} /></div>{r.on && <><Field label={L('Tous les combien de jours', 'Every how many days')}><Stepper label={L('Jours', 'Days')} value={r.everyDays} min={1} max={90} onValue={v => void set({ everyDays: Math.round(v) })} /></Field><Field label={L('À quelle heure', 'At what time')}><input className="in" type="time" value={r.time} onChange={e => e.target.value && void set({ time: e.target.value })} /></Field><p className="small soft">{next === today ? L('Prochain rappel : aujourd’hui.', 'Next reminder: today.') : `${L('Prochain rappel', 'Next reminder')} : ${dayName(next, { day: 'numeric', month: 'long' })}.`}{!native && ` ${L('Il sonne sur l’app Android, ou ici si les notifications sont autorisées dans Réglages, Rappels.', 'It rings in the Android app, or here when notifications are allowed in Settings, Reminders.')}`}</p></>}</section>
}
export const MeasureRemindersPage = () => <Page title={L('Mesures et photos', 'Measurements and photos')} parent="/reminders">{(Object.keys(MEASURE_REMINDERS) as MeasureReminder[]).map(k => <ReminderCard key={k} k={k} />)}</Page>
