import { existing, type Gear } from '@openlife/shared/loads.ts'
import type { Exercise } from '@openlife/shared/schema.ts'
import { exerciseById } from '@openlife/shared/exercises.ts'
import { get, list } from './store.ts'
import { units } from './units.ts'

/** The gym of the running workout, or the one the person is at. */
const here = () => { const g = list('gym'), at = list('workout').find(w => w.data.active)?.data.gymId; return (g.find(x => x.id === at) ?? g.find(x => x.data.current))?.data }
export const ownUnit = (id: string) => get('exercisePref', id)?.unit
/** What the loads of an exercise are made of: its unit, its stack, the bars and dumbbells around. */
export const gearOf = (id: string, ex: Pick<Exercise, 'equipment'> | undefined = get('exercise', id) ?? exerciseById.get(id)): Gear => { const mine = units().kg; return { equipment: ex?.equipment ?? [], gym: here(), stackKg: get('exercisePref', id)?.stackKg, unit: ownUnit(id) ?? mine, mine } }
export const realLoad = (id: string, kg: number) => existing(kg, gearOf(id))
