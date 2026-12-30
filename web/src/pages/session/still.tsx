import { useEffect, useRef, useState } from 'react'
import { endPlayer, idle, playAt, playedSets, segments } from '@openlife/shared/player.ts'
import { autoEnd, lastActivity } from '@openlife/shared/session.ts'
import { useProfile } from '../../lib/derive.ts'
import { L, timeOf } from '../../lib/i18n.ts'
import { go } from '../../lib/router.ts'
import { get, put, useList } from '../../lib/store.ts'
import { phoneAlarm, stopRest } from '../../lib/timer.ts'
import { Btn, Sheet, useUi } from '../../ui/kit.tsx'
import { AUTO_END, STILL } from './options.tsx'
import { finishNow, runsHere } from './start.ts'

/** Watches a running session from every page: asks after a while, then ends it at its last sign of life. */
export function StillTraining() {
  const rec = useList('workout').find(w => w.data.active), t = useProfile().training, ask = (t?.stillMin ?? STILL) * 60000, end = (t?.autoEndMin ?? AUTO_END) * 60000, [, tick] = useState(0), { toast } = useUi(), opened = useRef(Date.now())
  useEffect(() => { if (!rec) return; const f = () => tick(x => x + 1), i = setInterval(f, 15000); document.addEventListener('visibilitychange', f); return () => { clearInterval(i); document.removeEventListener('visibilitychange', f) } }, [!!rec])
  const w = rec?.data, id = rec?.id, quiet = w ? idle(w, Date.now()) : 0, here = !!id && runsHere(id)
  // Another phone may be running it and not have synced yet: this one waits much longer before touching it.
  const limit = here ? end : Math.max(end, 4 * 3600000), ticked = !!w && (w.timer ? playedSets(w, Date.now()).exercises.length > 0 : w.exercises.some(e => e.sets.some(s => s.done))), over = ask > 0 && !!w && quiet >= limit && ticked && (here || Date.now() - opened.current > 20000)
  useEffect(() => {
    if (!over || !id) return
    const x = get('workout', id); if (!x?.active) return
    stopRest(); let y = x
    if (x.timer) { const at = playAt(segments(x.timer, x.exercises.map(e => ({ exerciseId: e.exerciseId, ...e.sets[0] }))), x.timer, Date.now()); y = { ...endPlayer(x, at.over ? Date.now() : Math.max(at.since, lastActivity(x))), autoEnded: true } } else y = autoEnd(x)
    const { active: _, ...z } = y; const was = put('workout', id, z)
    toast(L(`Séance terminée toute seule à ${timeOf(z.end ?? new Date().toISOString())}`, `Workout finished by itself at ${timeOf(z.end ?? new Date().toISOString())}`), was); go(`/workout/${id}`, true)
  }, [over, id])
  const last = w && !w.timer ? lastActivity(w) : 0
  useEffect(() => { void phoneAlarm(78, last && ask && here ? last + ask : null, L('Toujours en train de t’entraîner ?', 'Still training?'), w?.name ?? '') }, [last, ask, here])
  if (!w || !id || !ask || quiet < ask || over || !here) return null
  const stay = () => { const x = get('workout', id); if (x) put('workout', id, { ...x, seenAt: new Date().toISOString() }) }
  return <Sheet title={L('Toujours en train de t’entraîner ?', 'Still training?')} onClose={stay}><p className="soft">{L(`Rien depuis ${Math.round(quiet / 60000)} minutes dans « ${w.name} ».`, `Nothing for ${Math.round(quiet / 60000)} minutes in “${w.name}”.`)} {ticked ? L('Sans réponse, elle se terminera à l’heure de ta dernière série, et tu pourras la reprendre.', 'With no answer, it will finish at the time of your last set, and you can resume it.') : L('Aucune série n’est cochée.', 'No set is ticked.')}</p><Btn k="p" wide onClick={() => { stay(); go('/session') }}>{L('Oui, je continue', 'Yes, carry on')}</Btn><Btn wide onClick={() => finishNow(id)}>{ticked ? L('Terminer la séance', 'Finish the workout') : L('Fermer la séance vide', 'Close the empty workout')}</Btn></Sheet>
}
