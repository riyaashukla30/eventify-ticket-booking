/** An event has started once its start time is now or in the past. */
export const hasStarted = (startsAt: string, now: Date) => new Date(startsAt) <= now;
