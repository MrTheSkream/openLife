import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/figtree'
import './styles.css'
import { CalendarDays, Dumbbell, Heart, Plus, Timer, UtensilsCrossed } from 'lucide-react'
import { Component, StrictMode, useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { getSession } from './lib/api.ts'
import { moduleOn, useProfile, useToday } from './lib/derive.ts'
import { keepConnected, pullHealth } from './lib/health.ts'
import { L, clock } from './lib/i18n.ts'
import { native } from './lib/native.ts'
import { planReminders } from './lib/reminders.ts'
import { back, go, useRoute } from './lib/router.ts'
import { dropLocal, get, localRecords, save, start, syncNow, useList } from './lib/store.ts'
import { useRest } from './lib/timer.ts'
import * as Food from './pages/food.tsx'
import * as H from './pages/health.tsx'
import { LoginPage } from './pages/login.tsx'
import * as M from './pages/more.tsx'
import * as S from './pages/settings.tsx'
import { TodayPage } from './pages/today.tsx'
import * as T from './pages/train.tsx'
import { Btn, Empty, Page, Ui, useUi } from './ui/kit.tsx'

S.applyLook(); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', S.applyLook)
const DATE = /^\d{4}-\d{2}-\d{2}$/
function Screen() {
  const r = useRoute(), today = useToday(), [a = '', b = ''] = r.parts, d = DATE.test(b) ? b : today
  useEffect(() => { scrollTo(0, 0) }, [r.path])
  switch (a) {
    case '': case 'day': return <TodayPage key={d} date={d} />
    case 'food': return <Food.FoodPage key={d} date={d} />
    case 'add': return <Food.AddFood key={r.q.toString()} q={r.q} />
    case 'recipes': return <Food.Recipes />; case 'recipe': return <Food.RecipePage key={b} id={b} />; case 'plan-food': return <Food.PlanFood key={d} date={d} />; case 'shopping': return <Food.Shopping />
    case 'nutrients': return <M.NutrientsPage />; case 'supplements': return <M.SupplementsPage />; case 'fasting': return <M.FastingPage />; case 'report': return <M.ReportPage />; case 'how': return <M.HowPage />
    case 'train': return <T.TrainPage />; case 'routine': return <T.RoutinePage key={b} id={b} />; case 'plan': return <T.PlanPage />; case 'starters': return <T.Starters />; case 'session': return <T.Session />; case 'workout': return <T.WorkoutPage key={b} id={b} fresh={r.q.has('new')} />; case 'history': return <T.HistoryPage />; case 'exercises': return <T.ExercisesPage />; case 'exercise': return <T.ExercisePage key={b} id={b} />; case 'stats': return <T.StatsPage />; case 'gyms': return <T.GymsPage />
    case 'health': return <H.HealthPage />; case 'sleep': return <H.SleepPage />; case 'steps': return <H.StepsPage />; case 'heart': return <H.HeartPage />; case 'weight': return <H.WeightPage />; case 'measures': return <H.MeasuresPage />; case 'photos': return <H.PhotosPage />
    case 'settings': return <S.SettingsPage />; case 'goals': return <S.GoalsPage />; case 'profile': return <S.ProfilePage />; case 'look': return <S.LookPage />; case 'modules': return <S.ModulesPage />; case 'reminders': return <S.RemindersPage />; case 'connect': return <S.ConnectPage />; case 'devices': return <S.DevicesPage />; case 'assistant': return <S.AssistantPage />; case 'data': return <S.DataPage />; case 'admin': return <S.AdminPage />; case 'setup': return <S.SetupPage />
    default: return <Page title="openLife" parent="/"><Empty action={<Btn onClick={() => go('/', true)}>{L('Ma journée', 'My day')}</Btn>}>{L('Cette page n’existe pas.', 'This page does not exist.')}</Empty></Page>
  }
}
const GROUP: Record<string, string> = { '': '/', day: '/', food: '/food', add: '/food', recipes: '/food', recipe: '/food', 'plan-food': '/food', shopping: '/food', nutrients: '/food', supplements: '/food', fasting: '/food', train: '/train', routine: '/train', plan: '/train', starters: '/train', workout: '/train', history: '/train', exercises: '/train', exercise: '/train', stats: '/train', gyms: '/train', health: '/health', sleep: '/health', steps: '/health', heart: '/health', weight: '/health', measures: '/health', photos: '/health', report: '/health' }
function Shell() {
  const r = useRoute(), a = r.parts[0] ?? '', p = useProfile(), run = useList('workout').some(w => w.data.active), rest = useRest(), { ask } = useUi(), cur = GROUP[a], [, t] = useState(0)
  useEffect(() => { if (!rest) return; const i = setInterval(() => t(x => x + 1), 500); return () => clearInterval(i) }, [rest])
  useEffect(() => {
    void syncNow(); void keepConnected().catch(() => {}); void pullHealth(3).catch(() => {}); void planReminders(get('profile', 'me') ?? p).catch(() => {})
    const vis = () => { if (!document.hidden) void pullHealth(2).catch(() => {}) }; document.addEventListener('visibilitychange', vis)
    let off: (() => void) | undefined
    if (native) void import('@capacitor/app').then(({ App }) => App.addListener('backButton', () => { const s = document.querySelector<HTMLButtonElement>('.sheet header .ib:last-child'); if (s) s.click(); else if (location.hash.length > 2) back('/'); else void App.minimizeApp() })).then(h => { off = () => void h.remove() })
    return () => { document.removeEventListener('visibilitychange', vis); off?.() }
  }, [])
  // Anything written before signing in can join the account.
  useEffect(() => { const s = getSession(); if (s && 'user' in s) void localRecords().then(async l => { if (!l.length || localStorage.getItem('ol.adopt') === 'no') return; if (await ask({ title: L('Reprendre les données de cet appareil ?', 'Bring over this device’s data?'), text: L(`${l.length} éléments notés sans compte peuvent rejoindre ton compte.`, `${l.length} items logged without an account can join your account.`), ok: L('Reprendre', 'Bring over') })) { save(l); await dropLocal() } else localStorage.setItem('ol.adopt', 'no') }) }, [])
  const tab = (to: string, icon: ReactNode, label: string) => <a href={`#${to}`} aria-current={cur === to ? 'page' : undefined}>{icon}{label}</a>
  if (a === 'session' || a === 'setup') return <Screen />
  return <><Screen />{run && <div className="live"><button onClick={() => go('/session')}><Timer size={20} /><span className="grow">{L('Séance en cours', 'Workout running')}</span>{rest && <span className="tn">{L('repos', 'rest')} {clock((rest.end - Date.now()) / 1000)}</span>}</button></div>}
    <nav className="tabs" aria-label={L('Navigation', 'Navigation')}><div>{tab('/', <CalendarDays size={23} />, L('Journée', 'Day'))}{moduleOn(p, 'food') ? tab('/food', <UtensilsCrossed size={23} />, L('Repas', 'Food')) : <span />}<button className="plus" aria-label={L('Ajouter un aliment', 'Add a food')} onClick={() => go('/add')}><Plus size={28} strokeWidth={2.6} /></button>{moduleOn(p, 'train') ? tab('/train', <Dumbbell size={23} />, L('Sport', 'Training')) : <span />}{tab('/health', <Heart size={23} />, L('Santé', 'Health'))}</div></nav></>
}
class Guard extends Component<{ children: ReactNode }, { e: Error | null }> {
  override state = { e: null as Error | null }
  static getDerivedStateFromError(e: Error) { return { e } }
  override render() { return this.state.e ? <main className="app stack"><h1>{L('Un problème est survenu', 'Something went wrong')}</h1><p className="soft">{L('Tes données sont enregistrées.', 'Your data is saved.')}</p><pre className="card small" style={{ whiteSpace: 'pre-wrap' }}>{String(this.state.e)}</pre><Btn k="p" onClick={() => { location.hash = ''; location.reload() }}>{L('Recharger', 'Reload')}</Btn></main> : this.props.children }
}
function App() {
  const [ready, setReady] = useState(false), [s, setS] = useState(getSession())
  useEffect(() => { if (s) void start().then(() => setReady(true)) }, [s])
  if (!s) return <LoginPage onDone={() => { const next = new URLSearchParams(location.search).get('next'); if (next?.startsWith('/oauth/authorize?')) location.href = next; else setS(getSession()) }} />
  return ready ? <Shell /> : null
}
// An assistant sent someone here to sign in; they already are.
const next = new URLSearchParams(location.search).get('next')
if (next?.startsWith('/oauth/authorize?') && getSession()) { sessionStorage.setItem('ol.next', next); void fetch('/api/me').then(r => { if (r.ok) location.replace(next); else { localStorage.removeItem('ol.session'); location.reload() } }) }
createRoot(document.getElementById('root')!).render(<StrictMode><Guard><Ui><App /></Ui></Guard></StrictMode>)
if (!__MOBILE__ && 'serviceWorker' in navigator && import.meta.env.PROD) void navigator.serviceWorker.register('/sw.js')
