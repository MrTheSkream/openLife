export const TYPES = ['compound', 'isolation', 'hold', 'power', 'cardio', 'mobility'] as const
export type ExerciseType = typeof TYPES[number]
