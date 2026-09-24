import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { isDemoData } from '../api/queries'
import type { ActivityType, ParticipantRole, Role } from '../api/types'
import { useI18n } from '../i18n/I18nContext'
import type { Locale } from '../i18n/messages'
import { memberStatus } from '../lib/format'
import { usePageTitle } from '../lib/usePageTitle'

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  usePageTitle(title)
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <div className="page-header__subtitle">{subtitle}</div>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  )
}

export function TypeTag({ type }: { type: ActivityType }) {
  const { t } = useI18n()
  return <span className={`tag tag--${type}`}>{t(`type.${type}`)}</span>
}

export function RoleBadge({ role }: { role: Role | ParticipantRole }) {
  const { t } = useI18n()
  return <span className={`badge badge--${role}`}>{t(`role.${role}`)}</span>
}

export function StatusBadge({ member }: { member: { joinedAt: string; lastActivityDate?: string } }) {
  const { t } = useI18n()
  const status = memberStatus(member)
  return <span className={`badge badge--${status}`}>{t(`status.${status}`)}</span>
}

export function Avatar({ firstName, lastName, size = 36 }: { firstName: string; lastName: string; size?: number }) {
  // Array.from keeps multi-code-unit letters (e.g. emoji) intact.
  const initials = [firstName, lastName].map((n) => Array.from(n.trim())[0] ?? '').join('').toUpperCase()
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.4)) }} aria-hidden="true">
      {initials || '?'}
    </span>
  )
}

/** Initials of the people on a tour, overlapping, with "+n" for the rest. */
export function Crew({ names, max = 5 }: { names: string[]; max?: number }) {
  const shown = names.slice(0, max)
  return (
    <span className="crew" aria-hidden="true">
      {shown.map((n, i) => {
        const [first = '', ...rest] = n.split(' ')
        return <Avatar key={`${i}-${n}`} firstName={first} lastName={rest.join(' ')} size={26} />
      })}
      {names.length > max && <span className="crew__more">+{names.length - max}</span>}
    </span>
  )
}

export function Loading() {
  const { t } = useI18n()
  return (
    <div className="state" role="status">
      {t('state.loading')}
    </div>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="state">{children}</div>
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  const { t } = useI18n()
  return (
    <div className="state state--error" role="alert">
      <p>{t('state.error')}</p>
      <button type="button" className="btn btn--primary btn--sm" onClick={onRetry}>
        {t('state.retry')}
      </button>
    </div>
  )
}

/** Renders loading/error for a query and the content once data is there. */
export function QueryView<T>({
  query,
  children,
}: {
  query: { data: T | undefined; isError: boolean; refetch: () => unknown }
  children: (data: T) => ReactNode
}) {
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />
  if (query.data === undefined) return <Loading />
  return <>{children(query.data)}</>
}

export function StatTile({ label, value, hint, to }: { label: string; value: ReactNode; hint?: string; to?: string }) {
  const body = (
    <>
      <span className="stat__label">{label}</span>
      <strong className="stat__value">{value}</strong>
      {hint && <span className="stat__hint">{hint}</span>}
    </>
  )
  if (to?.startsWith('#'))
    return (
      <a href={to} className="stat stat--link card">
        {body}
      </a>
    )
  return to ? (
    <Link to={to} className="stat stat--link card">
      {body}
    </Link>
  ) : (
    <div className="stat card">{body}</div>
  )
}

export type SortDir = 'asc' | 'desc'

/** Column header that sorts on click and reports its state to screen readers. */
export function SortableTh<K extends string>({
  column,
  sort,
  dir,
  onSort,
  numeric = false,
  children,
}: {
  column: K
  sort: K
  dir: SortDir
  onSort: (column: K) => void
  numeric?: boolean
  children: ReactNode
}) {
  const active = sort === column
  return (
    <th className={numeric ? 'num' : undefined} aria-sort={active ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button type="button" className={`th-sort ${active ? 'is-active' : ''}`} onClick={() => onSort(column)}>
        {children}
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          {(!active || dir === 'asc') && <path d="M2 4 5 1l3 3" fill="none" stroke="currentColor" strokeWidth="1.5" />}
          {(!active || dir === 'desc') && <path d="M2 6l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" />}
        </svg>
      </button>
    </th>
  )
}

/** "Showing 4 of 14", announced politely when filters change. */
export function ResultCount({ shown, total }: { shown: number; total: number }) {
  const { t, formatNumber } = useI18n()
  return (
    <span className="muted result-count" aria-live="polite">
      {t('list.showing', { shown: formatNumber(shown), total: formatNumber(total) })}
    </span>
  )
}

export function DemoBanner({ onReset }: { onReset?: () => void }) {
  const { t } = useI18n()
  if (!isDemoData) return null
  return (
    <div className="demo-banner" role="note">
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 4.5v4.5M8 11v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span className="demo-banner__text">{t('demo.banner')}</span>
      {onReset && (
        <button type="button" className="link-button demo-banner__reset" onClick={onReset}>
          {t('demo.reset')}
        </button>
      )}
    </div>
  )
}

export function LanguageSwitch({ className = '' }: { className?: string }) {
  const { locale, setLocale, t } = useI18n()
  const options: { value: Locale; label: string; name: string }[] = [
    { value: 'sr', label: 'SR', name: 'Srpski' },
    { value: 'en', label: 'EN', name: 'English' },
  ]
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label={t('nav.language')}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          lang={o.value === 'sr' ? 'sr-Latn' : 'en'}
          aria-label={o.name}
          aria-pressed={locale === o.value}
          className={locale === o.value ? 'is-active' : ''}
          onClick={() => setLocale(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="back">
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </Link>
  )
}
