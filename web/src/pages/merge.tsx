import { ArrowDownUp, Dumbbell, Image, MapPin, NotebookPen, Pin, Search, SlidersHorizontal, Star } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { exerciseById, type CatalogExercise } from '@openlife/shared/exercises.ts'
import { plain } from '@openlife/shared/foods.ts'
import { lateMerges, mergeExercise, mergedBest } from '@openlife/shared/merge.ts'
import { useExercises, useProfile, useWorkouts } from '../lib/derive.ts'
import { L, clock, dayName } from '../lib/i18n.ts'
import { go } from '../lib/router.ts'
import { list, save, useList } from '../lib/store.ts'
import { Ux } from '../lib/units.ts'
import { Figure } from '../ui/Figure.tsx'
import { Btn, Item, Sheet, useUi } from '../ui/kit.tsx'
import { PickExercise } from './exercises.tsx'

/** How much two names have in common, from 0 to 1, in either language. */
const words = (s: string) => new Set(plain(s).split(' ').filter(w => w.length > 2))
const alike = (a: CatalogExercise, b: CatalogExercise) => Math.max(...[a.name, a.en].flatMap(x => [b.name, b.en].map(y => { const p = words(x), q = words(y), n = [...p].filter(w => q.has(w)).length; return n / Math.max(1, Math.min(p.size, q.size) * 0.7 + Math.max(p.size, q.size) * 0.3) })))
/** First which one, then what will move, then a yes. */
export function MergeSheet({ id, onClose }: { id: string, onClose: () => void }) {
  const { all, of, nameOf } = useExercises(), me = of(id)!, done = useWorkouts(), [other, setOther] = useState<string | null>(null), [search, setSearch] = useState(false)
  const near = useMemo(() => { const n = new Map<string, number>(); for (const w of done) for (const e of w.exercises) n.set(e.exerciseId, (n.get(e.exerciseId) ?? 0) + 1); return all.filter(e => e.id !== id && (!exerciseById.has(e.id) || !exerciseById.has(id) || n.has(e.id))).map(e => ({ e, n: n.get(e.id) ?? 0, s: alike(me, e) })).filter(x => x.s >= 0.5 || !exerciseById.has(x.e.id)).sort((a, b) => b.s - a.s || b.n - a.n).slice(0, 8) }, [all, done, id])
  if (search) return <PickExercise title={L('Lequel est le même exercice ?', 'Which one is the same exercise?')} onClose={() => setSearch(false)} onPick={e => { if (e.id !== id) setOther(e.id); setSearch(false) }} />
  if (other && of(other)) return <Preview a={id} b={other} onBack={() => setOther(null)} onClose={onClose} />
  return <Sheet title={L('Fusionner deux exercices', 'Merge two exercises')} onClose={onClose}><p>{L(`Lequel est le même exercice que « ${nameOf(id)} » ? Rien ne change avant que tu confirmes.`, `Which one is the same exercise as “${nameOf(id)}”? Nothing changes until you confirm.`)}</p>
    {near.length > 0 && <div className="list">{near.map(({ e, n }) => <Item key={e.id} icon={<Figure ex={e} still size={52} />} title={nameOf(e.id)} sub={[exerciseById.has(e.id) ? L('Catalogue', 'Catalogue') : L('Créé par toi', 'Made by you'), n ? L(`${n} séance${n > 1 ? 's' : ''}`, `${n} workout${n > 1 ? 's' : ''}`) : ''].filter(Boolean).join(' · ')} onClick={() => setOther(e.id)} chevron />)}</div>}
    <Btn onClick={() => setSearch(true)}><Search size={18} />{L('Chercher un autre exercice', 'Search another exercise')}</Btn></Sheet>
}
function Preview({ a, b, onBack, onClose }: { a: string, b: string, onBack: () => void, onClose: () => void }) {
  const { of, nameOf } = useExercises(), done = useWorkouts(), p = useProfile(), { toast } = useUi(), [keep, setKeep] = useState(() => !exerciseById.has(a) && exerciseById.has(b) ? b : a), from = keep === a ? b : a, prefs = useList('exercisePref')
  const m = useMemo(() => mergeExercise(from, { id: keep, name: nameOf(keep), ex: of(keep) }, list, of(from)), [from, keep, done, prefs]), after = useMemo(() => mergedBest([from, keep], done, p.oneRm), [from, keep, done, p.oneRm]), u = Ux(prefs.find(x => x.id === keep)?.data.unit ? keep : from), best = after.best
  const merge = () => { const undo = save(m.edits); toast(L('Exercices fusionnés', 'Exercises merged'), undo); onClose(); go(`/exercise/${keep}`, true) }
  const row = (icon: ReactNode, title: string, sub?: string) => <Item icon={icon} title={title} sub={sub} />, one = (id: string, label: string, soft?: boolean) => <div className="row"><span style={{ flex: 'none', opacity: soft ? 0.55 : 1 }}>{of(id)?.anim ? <Figure ex={of(id)!} still size={52} /> : <span style={{ width: 52, height: 52, display: 'grid', placeItems: 'center' }}><Dumbbell size={24} className="soft" /></span>}</span><span className="grow"><small className="soft" style={{ display: 'block' }}>{label}</small><b>{nameOf(id)}</b></span></div>
  return <Sheet title={L('Vérifie avant de fusionner', 'Check before merging')} onClose={onBack}>
    <section className="stack" style={{ gap: '.6rem', background: 'var(--bg)', borderRadius: '1.15rem', padding: '.8rem 1rem' }}>{one(keep, L('On garde', 'Kept'))}<div style={{ borderTop: '1px solid var(--line)' }} />{one(from, m.gone ? L('Disparaît', 'Goes away') : L('Reste au catalogue, sans ton historique', 'Stays in the catalogue, without your history'), true)}<Btn sm k="t" onClick={() => setKeep(from)}><ArrowDownUp size={17} />{L('Garder plutôt l’autre', 'Keep the other one instead')}</Btn></section>
    {m.differs && <p className="bad">{L('Ces deux exercices ne comptent pas la même chose (poids, répétitions, temps ou distance). Es-tu sûr que c’est le même ?', 'These two do not count the same thing (weight, reps, time or distance). Are you sure they are the same?')}</p>}
    <p className="b">{L('Ce qui passe sur l’exercice gardé', 'What moves to the one kept')}</p>
    <div className="list">{row(<Dumbbell size={20} />, m.workouts ? L(`${m.workouts} séance${m.workouts > 1 ? 's' : ''}, ${m.sets} série${m.sets > 1 ? 's' : ''}`, `${m.workouts} workout${m.workouts > 1 ? 's' : ''}, ${m.sets} set${m.sets > 1 ? 's' : ''}`) : L('Aucune séance', 'No workout'), m.band ? L(`dont ${m.band} avec un élastique`, `${m.band} of them with a band`) : undefined)}
      {m.routines.length > 0 && row(<NotebookPen size={20} />, L(`${m.routines.length} séance${m.routines.length > 1 ? 's' : ''} type${m.routines.length > 1 ? 's' : ''}`, `${m.routines.length} routine${m.routines.length > 1 ? 's' : ''}`), m.routines.slice(0, 5).join(', '))}
      {m.gyms > 0 && row(<MapPin size={20} />, L('Réglages par salle', 'Settings per gym'))}{m.settings && row(<SlidersHorizontal size={20} />, L('Unité et poids de la machine', 'Unit and loads of the machine'))}{m.favorite && row(<Star size={20} />, L('Favori', 'Favourite'))}{m.pinned && row(<Pin size={20} />, L('Exercice clé épinglé', 'Pinned key lift'))}{m.note && row(<NotebookPen size={20} />, L('Notes, mises bout à bout', 'Notes, put together'))}{m.media && row(<Image size={20} />, L('Photo ou vidéo', 'Photo or video'))}</div>
    {m.mediaLeft && <p className="small soft">{L('Chacun a sa photo ou sa vidéo : celle de l’exercice gardé reste, l’autre ne s’affichera plus.', 'Each has its own photo or video: the one of the exercise kept stays, the other will no longer show.')}</p>}
    {after.sessions > 0 && <p className="small soft">{L(`Ensuite : ${after.sessions} séance${after.sessions > 1 ? 's' : ''} depuis le ${dayName(after.first!, { day: 'numeric', month: 'long', year: 'numeric' })}`, `Afterwards: ${after.sessions} workout${after.sessions > 1 ? 's' : ''} since ${dayName(after.first!, { day: 'numeric', month: 'long', year: 'numeric' })}`)}{best.kg ? `, ${L('meilleur poids', 'best load')} ${u.kg.s(best.kg, 2)}` : best.reps ? `, ${L('au mieux', 'at best')} ${best.reps} reps` : best.sec ? `, ${L('au mieux', 'at best')} ${clock(best.sec)}` : ''}.</p>}
    <Btn k="p" wide onClick={merge}>{L('Fusionner', 'Merge')}</Btn><p className="small soft" style={{ textAlign: 'center' }}>{L('Tu pourras annuler juste après.', 'You can undo right after.')}</p></Sheet>
}
/** Workouts and routines that arrive late, under an exercise merged away on another device, join the one that was kept. */
export function LateMerges() {
  const { nameOf } = useExercises(), workouts = useList('workout'), routines = useList('routine'), prefs = useList('exercisePref')
  useEffect(() => { if (!prefs.some(p => p.data.merged?.length)) return; const t = setTimeout(() => { const l = lateMerges(list, nameOf); if (l.length) save(l) }, 1500); return () => clearTimeout(t) }, [workouts, routines, prefs, nameOf])
  return null
}
