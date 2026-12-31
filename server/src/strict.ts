import { z } from 'zod'

/** What assistants often call something that has another name here. */
const HINTS: Record<string, string> = { superset: 'group', superset_group: 'group', weight: 'kg', weight_kg: 'kg', load: 'kg', seconds: 'sec', duration: 'sec', rest: 'restSec', rest_sec: 'restSec', notes: 'note', note: 'notes', warmup: 'type: "warmup"', per_side: 'repsRight', reps_right: 'repsRight', reps_min: 'reps', reps_max: 'repsMax', policy: 'progression.rule', distance: 'distanceM', minutes: 'sec', exercise: 'exerciseId', exercise_id: 'exerciseId', routine_id: 'routineId', dry_run: 'dryRun' }
/**
 * The same schema, refusing fields it does not know, at every depth. Left to itself a misspelt field is dropped and the
 * answer still says "saved": the assistant then tells the person something that is not true.
 */
export function strict<T extends z.ZodType>(s: T): T {
  const d = (s as any)._zod.def, like = (x: z.ZodType) => { const m = z.globalRegistry.get(s); return (m ? x.meta(m as any) : x) as unknown as T }
  switch (d.type) {
    case 'object': {
      const shape = Object.fromEntries(Object.entries(d.shape as Record<string, z.ZodType>).map(([k, v]) => [k, strict(v)])), names = Object.keys(shape)
      return like(z.strictObject(shape, { error: i => {
        if (i.code !== 'unrecognized_keys') return undefined
        return (i.keys as string[]).map(k => { const h = HINTS[k]; return `Unknown field "${k}"${h && names.includes(h.split(/[.:]/)[0]!) ? `, here it is ${h}` : ''}. Nothing was saved. Fields: ${names.join(', ')}` }).join('; ')
      } }))
    }
    case 'optional': case 'default': case 'nullable': case 'prefault': return like((s as any).clone({ ...d, innerType: strict(d.innerType) }))
    case 'array': return like((s as any).clone({ ...d, element: strict(d.element) }))
    case 'record': return like((s as any).clone({ ...d, valueType: strict(d.valueType) }))
    case 'union': return like((s as any).clone({ ...d, options: d.options.map(strict) }))
    default: return s
  }
}
/** Every field optional and none filled in by itself: a default would undo what the person had set. */
export const onlyGiven = <T extends z.ZodRawShape>(s: z.ZodObject<T>) => z.object(Object.fromEntries(Object.entries(s.shape).map(([k, v]) => { const d = (v as any)._zod.def; return [k, (d.type === 'default' ? d.innerType : v).optional()] }))) as unknown as z.ZodObject<{ [K in keyof T]: z.ZodOptional<T[K] extends z.ZodDefault<infer U> ? U : T[K]> }>
