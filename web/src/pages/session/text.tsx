import { reasonText as inWords } from '@openlife/shared/reasons.ts'
import type { DoneSet, Exercise, Tag, TargetSet, Timed } from '@openlife/shared/schema.ts'
import type { Near, SetRecord } from '@openlife/shared/session.ts'
import type { Reason } from '@openlife/shared/training.ts'
import { L, clock, fmt, getLang } from '../../lib/i18n.ts'
import { U, type Show } from '../../lib/units.ts'

// The last argument of these is how to write loads: `Ux(id)` for one exercise, the person's own unit otherwise.
export const reasonText = (r: Reason, u: Show = U) => inWords(r, getLang(), u.units())
export const secs = (s: number) => s >= 120 ? (s % 60 ? clock(s) : `${s / 60} min`) : `${s} s`
export const setText = (s: TargetSet | DoneSet, m?: Exercise['measure'], u: Show = U) => {
  const max = 'repsMax' in s && s.repsMax && s.reps != null && s.repsMax > s.reps ? `–${s.repsMax}` : '', done = 'done' in s && s.done
  const r = s.reps != null ? `${s.parts && s.parts.length > 1 ? `${s.parts.join('+')}` : s.reps}${max}${s.failure && !done ? '+' : ''}${'repsRight' in s && s.repsRight != null ? `/${s.repsRight}` : ''}` : s.failure ? L('max', 'max') : ''
  const t = [s.distanceM ? `${U.km.s(s.distanceM, 2)}` : '', s.sec != null ? (m === 'distanceTime' || s.sec >= 120 ? clock(s.sec) : `${s.sec} s`) : '', r && (s.kg ? `${r} × ${u.kg.s(s.kg, 2)}` : `${r} reps`)].filter(Boolean).join(' · ')
  return t + (s.band ? ` + ${s.band.name}` : '') + (s.assisted ? ` (${L('aide', 'assisted')})` : '')
}
export const summary = (sets: (TargetSet | DoneSet)[], m?: Exercise['measure'], u: Show = U) => { const t = sets.filter(s => s.type !== 'warmup').map(s => setText(s, m, u)); return t.length > 1 && t.every(x => x === t[0]) ? `${t.length} × ${t[0]}` : t.join(', ') }
export const typeName = (t: DoneSet['type']) => ({ work: L('Normale', 'Normal'), warmup: L('Échauffement', 'Warm-up'), drop: L('Dégressive', 'Drop set'), restpause: 'Rest-pause', backoff: L('Allègement', 'Back-off'), cluster: 'Cluster' })[t]
export const typeMark = (t: DoneSet['type'], n: number) => ({ work: String(n), warmup: L('É', 'W'), drop: 'D', restpause: 'RP', backoff: L('A', 'B'), cluster: 'C' })[t]
export const tagName = (t: Tag) => ({ red: L('Rouge', 'Red'), orange: 'Orange', yellow: L('Jaune', 'Yellow'), green: L('Vert', 'Green'), blue: L('Bleu', 'Blue'), purple: L('Violet', 'Purple'), pink: L('Rose', 'Pink'), black: L('Noir', 'Black'), grey: L('Gris', 'Grey') })[t]
export const tagColor = (t: Tag) => `var(--tag-${t})`
export const ruleName = (r: string) => ({ none: L('Aucune, je décide', 'None, I decide'), linear: L('Linéaire', 'Linear'), double: L('Double, série par série', 'Double, set by set'), steady: L('Double régulière', 'Steady double'), triple: 'Triple', greyskull: 'Greyskull', 531: '5/3/1', block: L('Accumulation, intensification', 'Accumulation, intensification'), time: L('Temps', 'Time') } as Record<string, string>)[r] ?? r
export const ruleHelp = (r: string) => ({
  none: L('Tu retrouves tes derniers poids, rien ne monte tout seul.', 'You get your last loads back, nothing goes up by itself.'),
  linear: L('Toutes les répétitions faites : le poids monte. Bloqué trois fois : on allège.', 'Every rep done: the load goes up. Stuck three times: it gets lighter.'),
  double: L('Chaque série gagne une répétition jusqu’au haut de la fourchette, puis le poids monte.', 'Each set gains a rep up to the top of the range, then the load goes up.'),
  steady: L('Le même nombre de répétitions sur toutes les séries : il monte quand la plus faible suit, puis le poids monte.', 'The same reps on every set: they go up when the weakest set follows, then the load goes up.'),
  triple: L('Répétitions, puis une série de plus, puis le poids.', 'Reps, then one more set, then load.'),
  greyskull: L('Dernière série à fond : réussie, le poids monte, et double si tu en fais deux fois plus.', 'Last set to the limit: done, the load goes up, twice as much if you double the reps.'),
  531: L('Trois semaines de plus en plus lourdes puis une légère, en % d’un max d’entraînement qui monte à chaque cycle.', 'Three weeks heavier and heavier then a light one, in % of a training max that goes up each cycle.'),
  block: L('D’abord des semaines de volume, puis des semaines lourdes, en % d’un max d’entraînement.', 'Weeks of volume first, then heavy weeks, in % of a training max.'),
  time: L('Quelques secondes de plus à chaque réussite.', 'A few more seconds each time you make it.'),
} as Record<string, string>)[r] ?? ''
export const recordText = (r: { what: string, value: number, reps?: number }, u: Show = U) => ({ kg: `${u.kg.s(r.value, 2)}`, reps: `${r.value} reps`, sec: secs(r.value), distanceM: `${U.km.s(r.value, 2)}`, e1rm: `1RM ${L('estimé', 'est.')} ${u.kg.s(r.value, 1)}`, volume: `volume ${u.kg.s(r.value, 0)}`, repMax: L(`${u.kg.s(r.value, 2)} sur ${r.reps} reps`, `${u.kg.s(r.value, 2)} for ${r.reps} reps`) } as Record<string, string>)[r.what] ?? ''
export const recordLine = (r: SetRecord, u: Show = U) => `${recordText(r, u)} (${L('avant', 'was')} ${r.what === 'e1rm' || r.what === 'repMax' ? `${u.kg.s(r.was, 2)}` : recordText({ ...r, value: r.was }, u)})`
export function nearText(n: Near, u: Show = U): string {
  const goal = n.what === 'sec' ? secs(n.need) : L(`${n.need} rep${n.need > 1 ? 's' : ''}`, `${n.need} rep${n.need > 1 ? 's' : ''}`), at = n.kg ? ` ${L('à', 'at')} ${u.kg.s(n.kg, 2)}` : ''
  const was = n.what === 'e1rm' ? L(`1RM estimé ${u.kg.s(n.was, 1)}`, `est. 1RM ${u.kg.s(n.was, 1)}`) : n.was ? (n.what === 'sec' ? secs(n.was) : `${n.was} reps`) : L('jamais fait', 'never done')
  return n.more <= 0 ? L(`Record si tu fais ton objectif (${goal}${at}, avant : ${was})`, `A record if you hit your target (${goal}${at}, before: ${was})`) : L(`Record à ${goal}${at} (avant : ${was})`, `Record at ${goal}${at} (before: ${was})`)
}
export const timedName = (m: Timed['mode']) => ({ circuit: 'Circuit', amrap: 'AMRAP', emom: 'EMOM', intervals: L('Intervalles', 'Intervals'), runwalk: L('Course et marche', 'Run and walk') })[m]
export const timedHelp = (m: Timed['mode']) => ({ circuit: L('Les exercices s’enchaînent, plusieurs tours.', 'Exercises back to back, several rounds.'), amrap: L('Le plus de tours possible dans le temps donné.', 'As many rounds as possible in the given time.'), emom: L('Un exercice démarre à chaque minute, le temps qui reste est ton repos.', 'An exercise starts every minute, what is left of it is your rest.'), intervals: L('Effort et repos au chrono. Tabata : 8 fois 20 s et 10 s.', 'Work and rest on the clock. Tabata: 8 times 20 s and 10 s.'), runwalk: L('Tu cours, tu marches, et tu recommences.', 'Run, walk, and again.') })[m]
export const timedText = (t: Timed) => {
  const r = L(`${t.rounds} tours`, `${t.rounds} rounds`), every = t.everySec ?? 60
  return t.mode === 'amrap' ? `AMRAP ${secs(t.totalSec ?? 600)}` : t.mode === 'emom' ? `EMOM ${t.rounds} × ${secs(every)}` : t.mode === 'intervals' ? `${t.rounds} × ${secs(t.workSec ?? 20)} / ${secs(t.restSec)}` : t.mode === 'runwalk' ? L(`${t.rounds} × ${secs(t.workSec ?? 60)} de course, ${secs(t.restSec)} de marche`, `${t.rounds} × ${secs(t.workSec ?? 60)} run, ${secs(t.restSec)} walk`) : `Circuit, ${r}`
}
