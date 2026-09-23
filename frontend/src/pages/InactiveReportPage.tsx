import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useInactiveMembers } from '../api/queries'
import { Avatar, Empty, PageHeader, QueryView } from '../components/ui'
import { useI18n } from '../i18n/I18nContext'
import { INACTIVE_AFTER_MONTHS, monthsAgoIso } from '../lib/format'
import { useUrlState } from '../lib/useUrlState'

const periods = [3, 6, 12, 24]
// Mail clients and browsers truncate long mailto: links; beyond this, copy instead.
const MAX_MAILTO_LENGTH = 1800

export function InactiveReportPage() {
  const { t, tn, formatDate } = useI18n()
  const [params] = useSearchParams()
  const update = useUrlState()
  const parsed = Number(params.get('months'))
  const months = periods.includes(parsed) ? parsed : INACTIVE_AFTER_MONTHS
  const since = monthsAgoIso(months)
  const query = useInactiveMembers(since)
  const data = query.data
  const [copied, setCopied] = useState(false)

  const emails = data?.map((m) => m.email) ?? []
  const mailto = `mailto:?bcc=${encodeURIComponent(emails.join(','))}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(emails.join(', '))
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <>
      <PageHeader
        title={t('inactive.title')}
        subtitle={t('inactive.subtitle')}
        actions={
          emails.length > 0 &&
          (mailto.length <= MAX_MAILTO_LENGTH ? (
            <a className="btn btn--primary btn--sm" href={mailto}>
              {tn('inactive.emailAll', emails.length)}
            </a>
          ) : (
            <button type="button" className="btn btn--primary btn--sm" onClick={() => void copy()}>
              {copied ? t('inactive.copied') : tn('inactive.copyAll', emails.length)}
            </button>
          ))
        }
      />

      <div className="toolbar">
        <div className="chips" role="group" aria-label={t('inactive.period')}>
          {periods.map((p) => (
            <button
              key={p}
              type="button"
              className={`chip ${months === p ? 'is-active' : ''}`}
              aria-pressed={months === p}
              onClick={() => {
                setCopied(false)
                update({ months: p === INACTIVE_AFTER_MONTHS ? null : String(p) })
              }}
            >
              {tn('inactive.months', p)}
            </button>
          ))}
        </div>
        <span className="muted">{t('inactive.since', { date: formatDate(since) })}</span>
      </div>

      <div className="card table-wrap">
        <QueryView query={query}>
          {(rows) =>
            rows.length === 0 ? (
              <Empty>{t('inactive.empty')}</Empty>
            ) : (
              <table className="table table--stack">
                <thead>
                  <tr>
                    <th>{t('inactive.col.name')}</th>
                    <th>{t('inactive.col.email')}</th>
                    <th>{t('inactive.col.last')}</th>
                    <th>{t('inactive.col.since')}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <div className="person">
                          <Avatar firstName={m.firstName} lastName={m.lastName} size={32} />
                          <Link to={`/members/${m.id}`}>
                            {m.firstName} {m.lastName}
                          </Link>
                        </div>
                      </td>
                      <td data-label={t('inactive.col.email')}>
                        <a href={`mailto:${m.email}`}>{m.email}</a>
                      </td>
                      <td data-label={t('inactive.col.last')} className="nowrap">
                        {m.lastActivityDate ? formatDate(m.lastActivityDate) : <span className="muted">{t('inactive.never')}</span>}
                      </td>
                      <td data-label={t('inactive.col.since')} className="nowrap">
                        {formatDate(m.joinedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          }
        </QueryView>
      </div>
    </>
  )
}
