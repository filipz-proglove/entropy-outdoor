import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { messages, type Locale, type Message, type MessageKey } from './messages'

const STORAGE_KEY = 'entropy.locale'

// Serbian in Latin script, as on entropycommunity.com.
const intlLocale: Record<Locale, string> = { en: 'en-GB', sr: 'sr-Latn-RS' }

type Vars = Record<string, string | number>

interface I18n {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: MessageKey, vars?: Vars) => string
  /** Plural-aware message; `count` is also available as {count}. */
  tn: (key: MessageKey, count: number, vars?: Vars) => string
  formatDate: (iso?: string) => string
  formatRange: (start: string, end: string) => string
  formatNumber: (n: number) => string
  /** "Ana, Luka and Nina" / "Ana, Luka i Nina" */
  formatList: (items: string[]) => string
  /** ISO 3166 code → country name in the UI language */
  countryName: (code: string) => string
  /** Euro cents → "25 €" / "25,50 €" (sr) or "€25" / "€25.50" (en) */
  formatMoney: (cents: number) => string
}

const I18nContext = createContext<I18n | null>(null)

function initialLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'en' || stored === 'sr') return stored
  } catch {
    // storage unavailable
  }
  // Serbian unless the person has picked English before.
  return 'sr'
}

const interpolate = (text: string, vars?: Vars) =>
  vars ? text.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m)) : text

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)

  useEffect(() => {
    document.documentElement.lang = locale === 'sr' ? 'sr-Latn' : 'en'
  }, [locale])

  const value = useMemo<I18n>(() => {
    const dict = messages[locale] as Record<MessageKey, Message>
    const tag = intlLocale[locale]
    const plurals = new Intl.PluralRules(tag)
    // ISO dates are calendar dates, so format them in UTC to avoid off-by-one days.
    const full = new Intl.DateTimeFormat(tag, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    const dayMonth = new Intl.DateTimeFormat(tag, { day: 'numeric', month: 'short', timeZone: 'UTC' })
    const numbers = new Intl.NumberFormat(tag)
    const list = new Intl.ListFormat(tag, { type: 'conjunction' })
    const regions = new Intl.DisplayNames([tag], { type: 'region' })
    const euros = new Intl.NumberFormat(tag, { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 0 })
    const eurosCents = new Intl.NumberFormat(tag, { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 })

    const formatDate = (iso?: string) => (iso ? full.format(new Date(iso)) : '—')

    return {
      locale,
      setLocale: (next) => {
        setLocaleState(next)
        try {
          localStorage.setItem(STORAGE_KEY, next)
        } catch {
          // keep for this session only
        }
      },
      t: (key, vars) => {
        const msg = dict[key]
        return interpolate(typeof msg === 'string' ? msg : msg.other, vars)
      },
      tn: (key, count, vars) => {
        const msg = dict[key]
        if (typeof msg === 'string') return interpolate(msg, { count: numbers.format(count), ...vars })
        const category = plurals.select(count)
        const form = category === 'one' ? msg.one : category === 'few' && msg.few ? msg.few : msg.other
        return interpolate(form, { count: numbers.format(count), ...vars })
      },
      formatDate,
      formatRange: (start, end) => {
        if (start === end) return formatDate(start)
        const sameYear = start.slice(0, 4) === end.slice(0, 4)
        return `${sameYear ? dayMonth.format(new Date(start)) : formatDate(start)} – ${formatDate(end)}`
      },
      formatNumber: (n) => numbers.format(n),
      formatList: (items) => list.format(items),
      countryName: (code) => regions.of(code) ?? code,
      formatMoney: (cents) => (cents % 100 === 0 ? euros : eurosCents).format(cents / 100),
    }
  }, [locale])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

// oxlint-disable-next-line react/only-export-components -- hook lives next to its provider
export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider')
  return ctx
}
