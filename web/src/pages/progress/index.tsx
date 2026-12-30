import type { ReactNode } from 'react'
import type { Period } from '@openlife/shared/recap.ts'
import type { Route } from '../../lib/router.ts'
import { ActivitiesPage } from './activities.tsx'
import { CalcPage } from './calc.tsx'
import { FormPage } from './form.tsx'
import { JournalPage } from './journal.tsx'
import { MeasuresPage } from './measures.tsx'
import { StreakPage } from './motivation.tsx'
import { PhotosPage } from './photos.tsx'
import { PressurePage } from './pressure.tsx'
import { RecapsPage, StoryPage } from './recaps.tsx'
import { MeasureRemindersPage } from './reminders.tsx'
import { AdventPage, SeasonPage } from './season.tsx'
import { SharePeriod, ShareWorkout } from './share.tsx'
import { StatsPage } from './stats.tsx'
import { BalancePage, StrengthPage } from './strength.tsx'
import { VolumePage } from './volume.tsx'

const isPeriod = (x: string): x is Period => x === 'week' || x === 'month' || x === 'year'
const DATE = /^\d{4}-\d{2}-\d{2}$/
/** Pages of the progress part, or null when the address belongs to someone else. */
export function progressPage({ parts: [a = '', b = '', c = ''] }: Route): ReactNode {
  switch (a) {
    case 'stats': return <StatsPage />; case 'strength': return <StrengthPage />; case 'balance': return <BalancePage />; case 'volume': return <VolumePage />; case 'calc': return <CalcPage />
    case 'activities': return <ActivitiesPage id={b} />; case 'streak': return <StreakPage />; case 'recaps': return <RecapsPage />; case 'journal': return <JournalPage />; case 'form': return <FormPage />
    case 'story': return isPeriod(b) && DATE.test(c) ? <StoryPage key={b + c} period={b} date={c} /> : <RecapsPage />
    case 'share': return isPeriod(b) && DATE.test(c) ? <SharePeriod period={b} date={c} /> : b === 'workout' ? <ShareWorkout id={c} /> : null
    case 'measures': return <MeasuresPage />; case 'photos': return <PhotosPage />; case 'pressure': return <PressurePage />; case 'measure-reminders': return <MeasureRemindersPage />
    case 'season': return <SeasonPage />; case 'advent': return <AdventPage />
  }
  return null
}
