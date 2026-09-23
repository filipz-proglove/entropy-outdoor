// Date and status helpers. Display formatting (dates, numbers, labels) lives in the i18n context.

// "Today" is a calendar date in Serbia, not in UTC, so a tour doesn't flip between
// upcoming and past around midnight.
const belgradeDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Belgrade',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export const todayIso = () => belgradeDate.format(new Date())

export function monthsAgoIso(months: number) {
  const [y, m, d] = todayIso().split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1 - months, d))
  return date.toISOString().slice(0, 10)
}

/** Members count as inactive after this many months without an activity */
export const INACTIVE_AFTER_MONTHS = 6

export type MemberStatus = 'new' | 'active' | 'inactive'

/**
 * New: joined recently and hasn't been on a tour yet.
 * Inactive: nothing in the last INACTIVE_AFTER_MONTHS, counted from the later of
 * the last tour and the join date, so new joiners are never "lapsed".
 */
export function memberStatus(m: { joinedAt: string; lastActivityDate?: string }): MemberStatus {
  const cutoff = monthsAgoIso(INACTIVE_AFTER_MONTHS)
  if (!m.lastActivityDate) return m.joinedAt >= cutoff ? 'new' : 'inactive'
  return m.lastActivityDate >= cutoff ? 'active' : 'inactive'
}

/** Latest date that shows the member was around: last tour or joining. */
export const lastSign = (m: { joinedAt: string; lastActivityDate?: string }) =>
  m.lastActivityDate && m.lastActivityDate > m.joinedAt ? m.lastActivityDate : m.joinedAt

/** Inclusive number of days a tour spans. */
export function tourDays(start: string, end: string) {
  return Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000) + 1
}

export type Season = 'winter' | 'spring' | 'summer' | 'autumn'

/** Meteorological seasons; December counts toward the next year's winter (e.g. "Winter 2026"). */
export function seasonOf(iso: string): { season: Season; year: number } {
  const year = Number(iso.slice(0, 4))
  const month = Number(iso.slice(5, 7))
  if (month === 12) return { season: 'winter', year: year + 1 }
  if (month <= 2) return { season: 'winter', year }
  if (month <= 5) return { season: 'spring', year }
  if (month <= 8) return { season: 'summer', year }
  return { season: 'autumn', year }
}
