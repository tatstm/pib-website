const TZ = 'America/New_York';

/** Brief and post dates are plain calendar dates: format them in UTC so they never shift a day. */
export const longDate = (d: Date) =>
  d.toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
export const shortDate = (d: Date) =>
  d.toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' });
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

/** Today's calendar date in New York, as YYYY-MM-DD. */
export function todayNY(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** Event times are stored as New York wall-clock text, e.g. "2026-10-29T19:30". */
const asUTC = (wall: string) => new Date(`${wall.length === 10 ? `${wall}T00:00` : wall}:00Z`);

export const eventDay = (wall: string) => wall.slice(0, 10);
export const hasTime = (wall: string) => wall.length > 10;
export const eventWeekdayDate = (wall: string) =>
  asUTC(wall).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
export const eventMonth = (wall: string) => asUTC(wall).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short' });
export const eventDayNum = (wall: string) => String(asUTC(wall).getUTCDate());
export const eventYear = (wall: string) => String(asUTC(wall).getUTCFullYear());
export const eventClock = (wall: string) =>
  asUTC(wall).toLocaleTimeString('en-US', { timeZone: 'UTC', hour: 'numeric', minute: '2-digit' }).replace(':00', '').toLowerCase();

/** "7:30 pm", "7:30–8:30 pm", or the free-text note when times are split. */
export function eventTime(e: { start: string; end?: string; timeNote?: string }): string | undefined {
  if (e.timeNote) return e.timeNote;
  if (!hasTime(e.start)) return undefined;
  return e.end && hasTime(e.end) ? `${eventClock(e.start)} – ${eventClock(e.end)}` : eventClock(e.start);
}

/** Wall-clock New York time to a real instant, for the calendar-safe <time datetime>. */
export function eventDateTimeAttr(wall: string): string {
  if (!hasTime(wall)) return wall;
  const guess = asUTC(wall);
  const tzName = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'longOffset' })
    .formatToParts(guess)
    .find((p) => p.type === 'timeZoneName')!.value; // "GMT-04:00"
  return `${wall}:00${tzName.replace('GMT', '') || '+00:00'}`;
}

/** Row date columns (posts, brief archive). */
export const monthShort = (d: Date) => d.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short' });
export const dayNum = (d: Date) => String(d.getUTCDate());
/** Rows show the year only when it is not the current one. */
export const isThisYear = (year: string | number) => String(year) === todayNY().slice(0, 4);
