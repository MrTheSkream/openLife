export type Quiet = { on: boolean, from: string, to: string }
/** True when a reminder at `time` (HH:MM) falls in the quiet hours, which may run past midnight. The end itself is not quiet. */
export const isQuiet = (q: Quiet | undefined, time: string) => !!q?.on && q.from !== q.to && (q.from < q.to ? time >= q.from && time < q.to : time >= q.from || time < q.to)
