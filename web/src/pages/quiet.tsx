import type { Profile } from '@openlife/shared/schema.ts'
import { isQuiet } from '@openlife/shared/quiet.ts'
import { L } from '../lib/i18n.ts'
import { Field, Input, Switch } from '../ui/kit.tsx'

/** Hours when no reminder rings. `muted` names the reminders set inside them, so the silence is never a surprise. */
export function QuietHours({ quiet, times, onChange }: { quiet: Profile['quiet'], times: { name: string, time: string }[], onChange: (q: NonNullable<Profile['quiet']>) => void }) {
  const q = quiet ?? { on: false, from: '22:00', to: '07:00' }, muted = times.filter(t => isQuiet(q, t.time))
  return <section className="card stack"><div className="row between"><span className="b">{L('Heures de silence', 'Quiet hours')}</span><Switch label={L('Heures de silence', 'Quiet hours')} on={q.on} onChange={on => onChange({ ...q, on })} /></div><p className="soft">{L('Aucun rappel ne sonne pendant ces heures. Il n’est pas rattrapé ensuite.', 'No reminder rings during these hours. It is not sent later either.')}</p>{q.on && <div className="row"><Field label={L('De', 'From')}><Input type="time" value={q.from} onChange={e => e.target.value && onChange({ ...q, from: e.target.value })} /></Field><Field label={L('À', 'To')}><Input type="time" value={q.to} onChange={e => e.target.value && onChange({ ...q, to: e.target.value })} /></Field></div>}{muted.length > 0 && <p className="err" role="status">{L('Muets avec ces heures', 'Silent with these hours')} : {muted.map(m => `${m.name} (${m.time})`).join(', ')}</p>}</section>
}
