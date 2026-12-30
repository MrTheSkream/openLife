// The moves of the rarer exercises. They come with the rest of the catalogue, after the app has opened.
import { FLOOR } from './moves-floor.ts'
import { GYM } from './moves-gym.ts'
import { IRON } from './moves-iron.ts'
import { SPORT } from './moves-sport.ts'
import type { Move } from './types.ts'

export const MORE: Record<string, Move> = { ...IRON, ...GYM, ...FLOOR, ...SPORT }
