/** The tab each progress page belongs to. */
export const PROGRESS_GROUP: Record<string, string> = { ...Object.fromEntries(['stats', 'strength', 'balance', 'volume', 'calc', 'activities', 'streak', 'recaps', 'story', 'share', 'journal', 'form'].map(k => [k, '/train'])), measures: '/health', photos: '/health', pressure: '/health', advent: '/' }
