import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/figtree'
import './styles.css'
import { CalendarDays, Dumbbell, Heart, History, Play, Plus, Timer, TrendingUp, UtensilsCrossed } from 'lucide-react'
import { Component, StrictMode, Suspense, lazy, useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { api, getSession, setSession, type Me } from './lib/api.ts'
import { missingNames, wantCatalog } from './lib/catalog.ts'
import { moduleOn, useProfile, useToday } from './lib/derive.ts'
import { keepConnected, pullHealth, sendFood } from './lib/health.ts'
import { L, clock } from './lib/i18n.ts'
import { PhoneBridge } from './lib/live.tsx'
import { ownUnit, realLoad } from './lib/loads.ts'
import { applyLook } from './lib/look.ts'
import { native } from './lib/native.ts'
import { sawNews } from './lib/news.ts'
import { planReminders } from './lib/reminders.ts'
import { back, go, useRoute } from './lib/router.ts'
import { dropLocal, get, localRecords, save, start, syncNow, useList } from './lib/store.ts'
import { useRest } from './lib/timer.ts'
import { units } from './lib/units.ts'
import { countIn } from '@openlife/shared/training.ts'
import * as Food from './pages/food.tsx'
import * as H from './pages/health.tsx'
import { AddFood } from './pages/food/add.tsx'
import { GuidePage, Tour } from './pages/guide.tsx'
import { LoginPage } from './pages/login.tsx'
import { LateMerges } from './pages/merge.tsx'
import { NewsSheet } from './pages/news.tsx'
import { PROGRESS_GROUP } from './pages/progress/group.ts'
import './pages/progress/progress.css'
import { SeasonLayer } from './pages/progress/season.tsx'
import { TodayPage } from './pages/today.tsx'
import * as T from './pages/train.tsx'
import { Btn, Ui, useUi } from './ui/kit.tsx'

applyLook(); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', applyLook)
const loadRest = () => import('./pages/rest.tsx'), Rest = lazy(loadRest)
const Splash = () => <div className="splash"><img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width="88" height="88" /></div>
const Demo = __DEMO__ ? lazy(() => import('./demo/demo.tsx').then(m => ({ default: m.DemoBar }))) : null
if (__DEMO__) { if (!getSession()) setSession({ local: true }); sawNews() }
const DATE = /^\d{4}-\d{2}-\d{2}$/
function Screen() {
  const r = useRoute(), today = useToday(), [a = '', b = ''] = r.parts, d = DATE.test(b) ? b : today
  useEffect(() => { scrollTo(0, 0) }, [r.path])
  switch (a) {
    case '': case 'day': return <TodayPage key={d} date={d} />
    case 'food': return <Food.FoodPage key={d} date={d} />
    case 'add': return <AddFood key={r.q.toString()} q={r.q} />
    case 'guide': return <GuidePage />
    case 'recipes': return <Food.Recipes />; case 'recipe': return <Food.RecipePage key={b} id={b} />; case 'food-ahead': return <Food.FoodAhead />; case 'plan-food': return <Food.PlanFood key={d} date={d} />; case 'shopping': return <Food.Shopping />; case 'pantry': return <Food.PantryPage />
    case 'start': return <T.StartNow key={b} id={b} />; case 'train': return <T.TrainPage />; case 'routine': return <T.RoutinePage key={b} id={b} />; case 'plan': return <T.PlanPage />; case 'starters': return <T.Starters />; case 'session': return <T.Session />; case 'workout': return <T.WorkoutPage key={b + r.q.has('edit')} id={b} fresh={r.q.has('new')} editing={r.q.has('edit')} />; case 'calendar': return <T.CalendarPage />; case 'build': return <T.BuildPage />; case 'history': return <T.HistoryPage />; case 'exercises': return <T.ExercisesPage />; case 'exercise': return <T.ExercisePage key={b} id={b} />; case 'ladders': return <T.LaddersPage key={b} id={b} />; case 'gyms': return <T.GymsPage />
    case 'health': return <H.HealthPage />; case 'sleep': return <H.SleepPage />; case 'steps': return <H.StepsPage />; case 'heart': return <H.HeartPage />; case 'weight': return <H.WeightPage />
    default: return <Suspense fallback={<main className="app" aria-busy="true" />}><Rest r={r} /></Suspense>
  }
}
const GROUP: Record<string, string> = { ...PROGRESS_GROUP, '': '/', day: '/', food: '/food', add: '/food', recipes: '/food', recipe: '/food', 'plan-food': '/food', 'food-ahead': '/food', shopping: '/food', pantry: '/food', 'food-month': '/food', 'meal-plan': '/food', nutrients: '/food', supplements: '/food', fasting: '/food', train: '/train', start: '/train', coach: '/train', routine: '/train', plan: '/train', starters: '/train', calendar: '/train', build: '/train', write: '/train', workout: '/train', history: '/train', exercises: '/train', exercise: '/train', ladders: '/train', gyms: '/train', health: '/health', sleep: '/health', steps: '/health', heart: '/health', weight: '/health', report: '/health' }
function Shell() {
  // Every target then falls on plates that exist: 2.5 kg, or 5 lb.
  countIn(units().kg, { unitOf: ownUnit, loadOf: realLoad })
  const r = useRoute(), a = r.parts[0] ?? '', p = useProfile(), run = useList('workout').some(w => w.data.active), rest = useRest(), { ask } = useUi(), cur = GROUP[a], [, t] = useState(0)
  useEffect(() => { if (!rest) return; const i = setInterval(() => t(x => x + 1), 500); return () => clearInterval(i) }, [rest])
  useEffect(() => {
    void syncNow().then(sendFood).catch(() => {}); void keepConnected().catch(() => {}); void pullHealth(3).catch(() => {}); void planReminders(get('profile', 'me') ?? p).catch(() => {})
    const vis = () => { if (!document.hidden) void pullHealth(2).catch(() => {}); void sendFood().catch(() => {}) }; document.addEventListener('visibilitychange', vis)
    let off: (() => void) | undefined
    if (native) void import('@capacitor/app').then(({ App }) => App.addListener('backButton', () => { const s = document.querySelector<HTMLButtonElement>('.sheet header .ib:last-child'); if (s) s.click(); else if (location.hash.length > 2) back('/'); else void App.minimizeApp() })).then(h => { off = () => void h.remove() })
    return () => { document.removeEventListener('visibilitychange', vis); off?.() }
  }, [])
  useEffect(() => { const i = setTimeout(() => void loadRest().catch(() => {}), 1500), j = setTimeout(() => void wantCatalog(), 400); return () => { clearTimeout(i); clearTimeout(j) } }, [])
  // Anything written before signing in can join the account.
  useEffect(() => { const s = getSession(); if (s && 'user' in s) void localRecords().then(async l => { if (!l.length || localStorage.getItem('ol.adopt') === 'no') return; if (await ask({ title: L('Reprendre les données de cet appareil ?', 'Bring over this device’s data?'), text: L(`${l.length} éléments notés sans compte peuvent rejoindre ton compte.`, `${l.length} items logged without an account can join your account.`), ok: L('Reprendre', 'Bring over') })) { save(l); await dropLocal() } else localStorage.setItem('ol.adopt', 'no') }) }, [])
  const tab = (to: string, icon: ReactNode, label: string) => <a href={`#${to}`} aria-current={here === to ? 'page' : undefined}>{icon}{label}</a>
  if (a === 'session' || a === 'setup') return <><Screen /><T.StillTraining /></>
  const food = moduleOn(p, 'food'), body = moduleOn(p, 'health') || moduleOn(p, 'body'), here = !food && a === 'stats' ? '/stats' : !body && a === 'history' ? '/history' : cur
  return <>{Demo && <Suspense fallback={null}><Demo /></Suspense>}<Screen /><SeasonLayer home={a === '' || a === 'day' || a === 'advent'} /><Tour /><NewsSheet /><T.StillTraining /><LateMerges />{run && <div className="live"><button onClick={() => go('/session')}><Timer size={20} /><span className="grow">{L('Séance en cours', 'Workout running')}</span>{rest && <span className="tn">{L('repos', 'rest')} {clock((rest.end - Date.now()) / 1000)}</span>}</button></div>}
    <nav className="tabs" aria-label={L('Navigation', 'Navigation')}><div>{tab('/', <CalendarDays size={23} />, L('Journée', 'Day'))}{food ? tab('/food', <UtensilsCrossed size={23} />, L('Repas', 'Food')) : tab('/stats', <TrendingUp size={23} />, L('Progrès', 'Progress'))}<button className="plus" aria-label={food ? L('Ajouter un aliment', 'Add a food') : L('Commencer une séance', 'Start a workout')} onClick={() => go(food ? '/add' : run ? '/session' : '/train')}>{food ? <Plus size={28} strokeWidth={2.6} /> : <Play size={26} strokeWidth={2.6} />}</button>{moduleOn(p, 'train') ? tab('/train', <Dumbbell size={23} />, L('Sport', 'Training')) : <span />}{body ? tab('/health', <Heart size={23} />, L('Santé', 'Health')) : tab('/history', <History size={23} />, L('Historique', 'History'))}</div></nav></>
}
class Guard extends Component<{ children: ReactNode }, { e: Error | null }> {
  override state = { e: null as Error | null }
  static getDerivedStateFromError(e: Error) { return { e } }
  override render() { return this.state.e ? <main className="app stack"><h1>{L('Un problème est survenu', 'Something went wrong')}</h1><p className="soft">{L('Tes données sont enregistrées.', 'Your data is saved.')}</p><pre className="card small" style={{ whiteSpace: 'pre-wrap' }}>{String(this.state.e)}</pre><Btn k="p" onClick={() => { location.hash = ''; location.reload() }}>{L('Recharger', 'Reload')}</Btn></main> : this.props.children }
}
function App() {
  const [ready, setReady] = useState(false), [s, setS] = useState(getSession())
  // Back from the identity provider with a cookie: ask who we are.
  useEffect(() => { const q = new URLSearchParams(location.search); if (q.get('sso') !== 'ok') return; void api<{ user: Me }>('/api/me', undefined, { server: '' }).then(r => { history.replaceState(null, '', '/'); setSession({ server: '', user: r.user }); location.reload() }, () => {}) }, [])
  useEffect(() => { if (s) void start().then(() => __DEMO__ ? import('./demo/demo.tsx').then(m => m.fill()) : undefined).then(() => missingNames() ? Promise.race([wantCatalog(), new Promise(ok => setTimeout(ok, 4000))]) : null).then(() => setReady(true)) }, [s])
  if (!s) return <LoginPage onDone={() => { const next = new URLSearchParams(location.search).get('next'); if (next?.startsWith('/oauth/authorize?')) location.href = next; else setS(getSession()) }} />
  return ready ? <><PhoneBridge /><Shell /></> : <Splash />
}
// An assistant sent someone here to sign in; they already are.
const next = new URLSearchParams(location.search).get('next')
if (next?.startsWith('/oauth/authorize?') && getSession()) { sessionStorage.setItem('ol.next', next); void fetch('/api/me').then(r => { if (r.ok) location.replace(next); else { localStorage.removeItem('ol.session'); location.reload() } }) }
createRoot(document.getElementById('root')!).render(<StrictMode><Guard><Ui><App /></Ui></Guard></StrictMode>)
if (!__MOBILE__ && !__DEMO__ && 'serviceWorker' in navigator && import.meta.env.PROD) void navigator.serviceWorker.register('/sw.js')
