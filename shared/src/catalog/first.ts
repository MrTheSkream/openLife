// What is there as soon as the program starts. In Node that is the whole catalogue. When the app is built, vite.config.ts puts
// the everyday exercises here instead, as lines (see rows.ts); web/src/lib/catalog.ts brings the rest a moment later.
import { buildAll } from './tables.ts'

export const FIRST = buildAll()
