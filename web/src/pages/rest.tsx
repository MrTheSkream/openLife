import { L } from '../lib/i18n.ts'
import { go, type Route } from '../lib/router.ts'
import { Btn, Empty, Page } from '../ui/kit.tsx'
import { AdminPage } from './admin.tsx'
import { AiSettingsPage } from './ai-settings.tsx'
import { ChatPage, CoachPage } from './coach.tsx'
import * as C from './coaching.tsx'
import { DayScreenPage } from './day-screen.tsx'
import { MonthPage } from './food/balance.tsx'
import { WeekPlanPage } from './food/week.tsx'
import * as M from './more.tsx'
import { NewsPage } from './news.tsx'
import { PhonePage } from './phone.tsx'
import { progressPage } from './progress/index.tsx'
import { ServicesPage } from './services.tsx'
import { WritePage } from './session/write.tsx'
import * as S from './settings.tsx'

/** Pages opened now and then. They are read after the first screen is up, so that the app opens faster. */
export default function Rest({ r }: { r: Route }) {
  const mine = progressPage(r), [a = '', b = ''] = r.parts; if (mine) return mine
  switch (a) {
    case 'food-month': return <MonthPage />; case 'meal-plan': return <WeekPlanPage day={/^[0-6]$/.test(b) ? +b : undefined} />; case 'day-screen': return <DayScreenPage />; case 'ai': return <AiSettingsPage />
    case 'coach': return b ? <ChatPage key={b} id={b} workoutId={r.q.get('workout')} ask={r.q.get('ask')} /> : <CoachPage />
    case 'write': return <WritePage key={r.q.get('date') ?? ''} day={/^\d{4}-\d{2}-\d{2}$/.test(r.q.get('date') ?? '') ? r.q.get('date')! : undefined} />
    case 'nutrients': return <M.NutrientsPage />; case 'supplements': return <M.SupplementsPage />; case 'fasting': return <M.FastingPage />; case 'report': return <M.ReportPage />; case 'how': return <M.HowPage />
    case 'settings': return <S.SettingsPage />; case 'goals': return <S.GoalsPage />; case 'profile': return <S.ProfilePage />; case 'look': return <S.LookPage />; case 'modules': return <S.ModulesPage />; case 'reminders': return <S.RemindersPage />; case 'connect': return <S.ConnectPage />; case 'devices': return <S.DevicesPage />; case 'assistant': return <S.AssistantPage />; case 'data': return <S.DataPage />; case 'admin': return <AdminPage />; case 'services': return <ServicesPage />; case 'sharing': return <C.SharingPage />; case 'members': return <C.MembersPage />; case 'member': return r.parts[2] === 'workout' && r.parts[3] ? <C.MemberWorkout key={r.path} id={b} workout={r.parts[3]} /> : <C.MemberPage key={b} id={b} />; case 'phone': return <PhonePage />; case 'news': return <NewsPage />; case 'setup': return <S.SetupPage />
    default: return <Page title="openLife" parent="/"><Empty action={<Btn onClick={() => go('/', true)}>{L('Ma journée', 'My day')}</Btn>}>{L('Cette page n’existe pas.', 'This page does not exist.')}</Empty></Page>
  }
}
