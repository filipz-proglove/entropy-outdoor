import type { ActivityType, Role } from '../api/types'

// ISO dates are calendar dates, so format them in UTC to avoid off-by-one days.
const dayMonthYear = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const dayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

export const formatDate = (iso?: string) => (iso ? dayMonthYear.format(new Date(iso)) : '—')

export function formatRange(start: string, end: string) {
  if (start === end) return formatDate(start)
  const sameYear = start.slice(0, 4) === end.slice(0, 4)
  return `${sameYear ? dayMonth.format(new Date(start)) : formatDate(start)} – ${formatDate(end)}`
}

export const activityTypeLabels: Record<ActivityType, string> = {
  'via-ferrata': 'Via ferrata',
  hiking: 'Hiking',
  canyoning: 'Canyoning',
  emtb: 'eMTB',
}

export const roleLabels: Record<Role, string> = {
  admin: 'Admin',
  guide: 'Guide',
  member: 'Member',
}

export const todayIso = () => new Date().toISOString().slice(0, 10)

export function monthsAgoIso(months: number) {
  const d = new Date()
  d.setUTCMonth(d.getUTCMonth() - months)
  return d.toISOString().slice(0, 10)
}

/** Members count as inactive after this many months without an activity */
export const INACTIVE_AFTER_MONTHS = 6

export const isInactive = (lastActivityDate?: string) =>
  !lastActivityDate || lastActivityDate < monthsAgoIso(INACTIVE_AFTER_MONTHS)
