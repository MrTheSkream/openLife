import { ChevronDown, Minus, Pause, Play, Plus, SkipBack, SkipForward, SlidersHorizontal, Trophy } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { jump, pause, playAt, playedSets, segments, unpause } from '@openlife/shared/player.ts'
import type { Player, Workout } from '@openlife/shared/schema.ts'
import { cue, wakeSound } from '../../lib/cues.ts'
import { useExercises } from '../../lib/derive.ts'
import { flash } from '../../lib/flash.ts'
import { L, clock, fmt } from '../../lib/i18n.ts'
import { Ux } from '../../lib/units.ts'
import { back, go } from '../../lib/router.ts'
import { native } from '../../lib/native.ts'
import { get, put, remove } from '../../lib/store.ts'
import { phoneAlarm } from '../../lib/timer.ts'
import { Figure } from '../../ui/Figure.tsx'
import { Btn, Icon, useUi } from '../../ui/kit.tsx'
import { useAwake } from './live.tsx'
import { SessionOptions } from './options.tsx'
import { finishNow } from './start.ts'
import { secs, timedText } from './text.tsx'
import './session.css'

/** Full screen, readable from the floor. The clock comes from the time of day, so nothing here has to keep running. */
export function PlayerPage({ id, w }: { id: string, w: Workout }) {
  const p = w.timer!, { of, nameOf } = useExercises(), { ask, toast } = useUi(), [now, setNow] = useState(Date.now()), [opts, setOpts] = useState(false), stations = useMemo(() => w.exercises.map(e => ({ exerciseId: e.exerciseId, ...e.sets[0] })), [w.exercises]), segs = useMemo(() => segments(p, stations), [p, stations])
  useAwake()
  useEffect(() => { const f = () => setNow(Date.now()), i = setInterval(f, 200); document.addEventListener('visibilitychange', f); return () => { clearInterval(i); document.removeEventListener('visibilitychange', f) } }, [])
  const at = playAt(segs, p, Math.max(now, Date.parse(p.since))), s = segs[Math.min(at.i, segs.length - 1)]!, e = w.exercises[s.station], st = stations[s.station], ex = e && of(e.exerciseId), work = s.kind === 'work' || s.kind === 'warmup' || s.kind === 'cooldown', left = at.left, got = p.got[at.i], reps = got?.reps ?? st?.reps, counted = st?.reps != null && !(p.mode === 'runwalk' || p.mode === 'intervals' || (p.mode === 'circuit' && p.workSec))
  const save = (f: (p: Player) => Player) => { wakeSound(); const x = get('workout', id); if (x?.timer) { put('workout', id, { ...x, timer: f(x.timer), seenAt: new Date().toISOString() }); setNow(Date.now()) } }
  const mark = (q: Player, i: number, c: Player['got'][string]) => ({ ...q, got: { ...q.got, [i]: { ...q.got[i], ...c } } })
  const nameAt = (i: number) => { const x = segs[i], y = x && w.exercises[x.station]; return y ? nameOf(y.exerciseId, y.name) : '' }, say = (i: number) => { const x = segs[i], y = x && stations[x.station]; return [nameAt(i), p.mode === 'runwalk' || !y ? '' : counted && y.reps ? L(`${y.reps} répétitions`, `${y.reps} reps`) : x!.sec ? L(`${x!.sec} secondes`, `${x!.sec} seconds`) : ''].filter(Boolean).join(', ') }
  // Announce what just began, and only that: after a lock, the segments gone by stay quiet.
  const heard = useRef<{ i: number, sec: number, over: boolean } | null>(null)
  useEffect(() => {
    const h = heard.current, sec = left != null ? Math.ceil(left) : -1; heard.current = { i: at.i, sec, over: at.over }
    if (p.paused) return
    if (!h) { if (!at.over && s.kind === 'prep' && at.elapsed < 2) cue('ready', say(at.i + 1)); return }
    if (at.over) { if (!h.over) { cue('end'); flash() } return }
    if (at.i !== h.i) {
      const from = segs[h.i]?.kind; flash()
      if (!work) { cue('stop'); const i = at.i, t = setTimeout(() => { if (heard.current?.i === i) cue('next', say(i)) }, 1300); void t }
      else if (from === 'prep' || from === 'rest' || from === 'round') cue('go')
      else cue('next', say(at.i))
    } else if (sec !== h.sec && sec >= 1 && sec <= 3) cue('count')
    else if (work && s.sec && s.sec >= 40 && h.sec > s.sec / 2 && sec <= s.sec / 2) cue('half')
  }, [at.i, at.over, left != null ? Math.ceil(left) : -1, p.paused])
  // With the screen off, the phone itself tells the next changes.
  useEffect(() => {
    if (!native) return
    const plan = () => { for (let k = 0; k < 20; k++) void phoneAlarm(79 + k, null); if (!document.hidden || p.paused || at.over) return; let t = at.since; for (let k = 0; k < 20; k++) { const x = segs[at.i + k]; if (!x?.sec) break; t += x.sec * 1000; const n = segs[at.i + k + 1]; void phoneAlarm(79 + k, t, n ? (n.kind === 'rest' || n.kind === 'round' ? L('Repos', 'Rest') : nameAt(at.i + k + 1)) : L('Séance finie', 'Workout done'), n ? w.name : L('Reviens l’enregistrer', 'Come back to save it')) } }
    document.addEventListener('visibilitychange', plan); return () => { document.removeEventListener('visibilitychange', plan); for (let k = 0; k < 20; k++) void phoneAlarm(79 + k, null) }
  }, [p, segs])
  const forward = () => save(q => { const a = playAt(segs, q, Date.now()), x = segs[a.i]; if (!x || a.over) return q; const kept = x.kind === 'work' && x.sec != null && p.mode !== 'emom' ? mark(q, a.i, a.elapsed >= 5 ? { sec: Math.round(a.elapsed) } : { skip: true }) : x.kind === 'work' && p.mode === 'emom' && a.elapsed < 5 ? mark(q, a.i, { skip: true }) : q; return jump(kept, a.i + 1, Date.now()) })
  const before = () => save(q => { const a = playAt(segs, q, Date.now()); let i = Math.min(a.i, segs.length) - 1; while (i > 0 && segs[i]!.kind !== 'work') i--; if (i < 0) return q; const g = { ...q.got }; delete g[i]; delete g[a.i]; return jump({ ...q, got: g }, i, Date.now()) })
  const setReps = (n: number) => save(q => mark(q, playAt(segs, q, Date.now()).i, { reps: Math.max(0, n) }))
  const quit = async () => { const n = playedSets(w, Date.now()).exercises.length; if (at.over) return finishNow(id); if (!await ask({ title: L('Arrêter ici ?', 'Stop here?'), text: n ? L('Ce qui est fait sera gardé.', 'What is done will be kept.') : L('Rien n’est encore fait, rien ne sera gardé.', 'Nothing is done yet, nothing will be kept.'), ok: L('Arrêter', 'Stop') })) return; finishNow(id) }
  const upNext = (() => { for (let i = at.i + 1; i < Math.min(segs.length, at.i + 4); i++) if (segs[i]!.kind !== 'rest' && segs[i]!.kind !== 'round') return i; return -1 })(), result = at.over ? playedSets(w, now) : null, amrapRounds = p.mode === 'amrap' ? s.round - 1 : 0
  const label = at.over ? '' : p.paused ? L('En pause', 'Paused') : s.kind === 'prep' ? L('Prépare-toi', 'Get ready') : s.kind === 'rest' ? L('Repos', 'Rest') : s.kind === 'round' ? L('Repos entre les tours', 'Rest between rounds') : s.kind === 'warmup' ? L('Mise en route', 'Warm-up') : s.kind === 'cooldown' ? L('Retour au calme', 'Cool-down') : L('À toi', 'Your turn')
  return <div className="play" data-k={at.over ? 'over' : work ? 'work' : s.kind === 'prep' ? 'prep' : 'rest'}>
    <div className="top"><Icon label={L('Réduire', 'Minimise')} onClick={() => back('/train')}><ChevronDown /></Icon><h1>{w.name}<small className="soft" style={{ display: 'block', fontSize: '.88rem', fontWeight: 560 }}>{timedText(p)}</small></h1><Icon label={L('Réglages de la séance', 'Workout settings')} onClick={() => setOpts(true)}><SlidersHorizontal size={20} /></Icon><Btn sm onClick={() => void quit()}>{at.over ? L('Fermer', 'Close') : L('Arrêter', 'Stop')}</Btn></div>
    {at.over ? <div className="mid"><Trophy size={54} color="var(--ok)" /><h2 style={{ fontSize: '2rem' }}>{L('C’est fini', 'All done')}</h2>{p.mode === 'amrap' && <p className="num" style={{ fontSize: '1.4rem' }}>{L(`${result!.rounds} tour${result!.rounds > 1 ? 's' : ''} complet${result!.rounds > 1 ? 's' : ''}`, `${result!.rounds} full round${result!.rounds > 1 ? 's' : ''}`)}</p>}
      <div className="stack" style={{ gap: '.2rem' }}>{result!.exercises.map((x, k) => { const r = x.sets.reduce((a, y) => a + (y.reps ?? 0), 0), t = x.sets.reduce((a, y) => a + (y.sec ?? 0), 0); return <p key={k}>{nameOf(x.exerciseId, x.name)} : <b>{[r ? `${r} reps` : '', t ? secs(t) : ''].filter(Boolean).join(', ')}</b></p> })}</div>
      {p.mode === 'amrap' && work && st?.reps != null && at.i < segs.length && <div className="stack" style={{ gap: '.3rem', justifyItems: 'center' }}><p className="soft small">{L('Répétitions faites sur le dernier exercice', 'Reps done on the last exercise')} : {nameAt(at.i)}</p><Reps n={got?.reps ?? 0} onSet={setReps} /></div>}</div>
      : <div className="mid" aria-live="off"><p className="b" style={{ color: 'var(--pc)', fontSize: '1.15rem' }}>{label}</p>
        {ex && <Figure key={`${ex.id}-${work}`} ex={ex} {...(work ? {} : { still: true })} />}
        <h2 style={{ fontSize: '1.6rem' }}>{nameAt(at.i)}</h2>{st && (counted || !!st.kg) && <p style={{ fontSize: '1.1rem' }}>{[counted ? `${reps} reps` : '', st.kg ? `${Ux(st.exerciseId).kg.s(st.kg, 2)}` : ''].filter(Boolean).join(' × ')}</p>}
        <p className="num time" role="timer" aria-label={label}>{clock(p.mode === 'amrap' && work ? at.capLeft ?? 0 : left != null ? Math.ceil(left) : at.elapsed)}</p>
        <p className="soft">{p.mode === 'amrap' ? L(`${amrapRounds} tours faits`, `${amrapRounds} rounds done`) : p.mode === 'emom' ? L(`Minute ${s.round} sur ${p.rounds}`, `Interval ${s.round} of ${p.rounds}`) : L(`Tour ${s.round} sur ${p.rounds}`, `Round ${s.round} of ${p.rounds}`)}{work && upNext >= 0 && ` · ${L('ensuite', 'next')} ${nameAt(upNext)}`}</p>{work && counted && <Reps n={reps ?? 0} onSet={setReps} />}</div>}
    <div className="act">{at.over ? <><Btn k="p" wide onClick={() => finishNow(id)}>{L('Enregistrer la séance', 'Save the workout')}</Btn><Btn wide k="d" onClick={async () => { if (await ask({ title: L('Abandonner la séance ?', 'Discard the workout?'), ok: L('Abandonner', 'Discard'), danger: true })) { toast(L('Séance abandonnée', 'Workout discarded'), remove('workout', id)); go('/train', true) } }}>{L('Abandonner', 'Discard')}</Btn></> : <>
      <Btn k="p" wide onClick={forward}>{work ? (s.sec == null || p.mode === 'amrap' ? L('Fait', 'Done') : L('Passer', 'Skip')) : L('Commencer maintenant', 'Start now')}</Btn>
      <div className="row"><Btn className="grow" onClick={before}><SkipBack size={19} />{L('Revenir', 'Back')}</Btn><Btn className="grow" onClick={() => save(q => q.paused ? unpause(q, Date.now()) : pause(q, Date.now()))}>{p.paused ? <><Play size={19} />{L('Reprendre', 'Resume')}</> : <><Pause size={19} />{L('Pause', 'Pause')}</>}</Btn>{work && <Btn aria-label={L('Ne pas compter celui-ci', 'Do not count this one')} onClick={() => save(q => { const a = playAt(segs, q, Date.now()); return a.over ? q : jump(mark(q, a.i, { skip: true }), a.i + 1, Date.now()) })}><SkipForward size={19} /></Btn>}</div></>}</div>
    {opts && <SessionOptions timed onClose={() => setOpts(false)} />}
  </div>
}
const Reps = ({ n, onSet }: { n: number, onSet: (n: number) => void }) => <div className="row" role="group" aria-label={L('Répétitions', 'Reps')}><Icon label={L('Moins', 'Less')} onClick={() => onSet(n - 1)}><Minus /></Icon><b className="num" style={{ fontSize: '1.5rem', minWidth: '3rem', textAlign: 'center' }}>{n}</b><Icon label={L('Plus', 'More')} onClick={() => onSet(n + 1)}><Plus /></Icon></div>
