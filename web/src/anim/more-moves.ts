// The moves of the rarer exercises. They come with the rest of the catalogue, after the app has opened.
import { CARE } from './moves-care.ts'
import { FLOOR } from './moves-floor.ts'
import { GYM } from './moves-gym.ts'
import { IRON } from './moves-iron.ts'
import { PULLEY } from './moves-pulley.ts'
import { SPORT } from './moves-sport.ts'
import { SUPPLE } from './moves-supple.ts'
import type { Move } from './types.ts'

export const MORE: Record<string, Move> = { ...IRON, ...GYM, ...FLOOR, ...SPORT, ...PULLEY, ...SUPPLE, ...CARE }
