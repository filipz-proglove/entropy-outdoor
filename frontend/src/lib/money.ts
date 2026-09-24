import type { Activity, Participant } from '../api/types'

/** What a participant has to pay for a tour, in cents. Guides pay nothing. */
export function dueCents(activity: Pick<Activity, 'priceCents'>, p: Pick<Participant, 'role' | 'priceCents'>) {
  if (p.role === 'leader') return 0
  return p.priceCents ?? activity.priceCents ?? 0
}

/** What is still owed, never negative. */
export function owedCents(
  activity: Pick<Activity, 'priceCents'>,
  p: Pick<Participant, 'role' | 'priceCents' | 'paidCents'>,
) {
  return Math.max(0, dueCents(activity, p) - p.paidCents)
}

/**
 * Parses what people type for an amount: "25", "25,5", "25.50", "1.250,00", "€ 40".
 * Returns cents, or null when it isn't a valid non-negative amount.
 */
export function parseEur(input: string): number | null {
  let s = input.replace(/[€\s]/g, '').replace(/eur/i, '')
  if (!s) return null
  const lastComma = s.lastIndexOf(',')
  const lastDot = s.lastIndexOf('.')
  // The last separator followed by 1–2 digits is the decimal mark; others are thousands.
  const decimalAt = Math.max(lastComma, lastDot)
  if (decimalAt >= 0 && s.length - decimalAt - 1 <= 2) {
    s = s.slice(0, decimalAt).replace(/[.,]/g, '') + '.' + s.slice(decimalAt + 1)
  } else {
    s = s.replace(/[.,]/g, '')
  }
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null
  return Math.round(Number(s) * 100)
}

/** Cents → plain editable text in the UI language ("25,50" / "25.50"); empty for undefined. */
export function centsToInput(cents: number | undefined, locale: 'sr' | 'en') {
  if (cents === undefined) return ''
  const text = (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)
  return locale === 'sr' ? text.replace('.', ',') : text
}
