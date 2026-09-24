import { useEffect } from 'react'
import { Link } from 'react-router'
import { isDemoData } from '../api/queries'
import type { Member, MemberActivity } from '../api/types'
import { useI18n } from '../i18n/I18nContext'
import { todayIso, tourDays } from '../lib/format'
import { personName } from '../lib/people'
import { TypeTag } from './ui'

const PRINT_CLASS = 'printing-logbook'

/** The tours a guide led, as a printable record for licensing or insurance. */
export function GuideLogbook({ member, led }: { member: Member; led: MemberActivity[] }) {
  const { t, tn, formatRange, formatDate, formatList, formatNumber, countryName } = useI18n()

  // Only the logbook is printed; the class is removed again after the print dialog closes.
  useEffect(() => {
    const done = () => document.body.classList.remove(PRINT_CLASS)
    window.addEventListener('afterprint', done)
    return () => {
      window.removeEventListener('afterprint', done)
      done()
    }
  }, [])

  const print = () => {
    document.body.classList.add(PRINT_CLASS)
    window.print()
  }

  const rows = [...led].sort((a, b) => a.startDate.localeCompare(b.startDate))
  const totalDays = rows.reduce((sum, a) => sum + tourDays(a.startDate, a.endDate), 0)
  const totalPeople = rows.reduce((sum, a) => sum + a.participants.filter((p) => p.role === 'participant').length, 0)
  const name = `${member.firstName} ${member.lastName}`.trim()

  return (
    <section id="logbook" className="card section-card logbook" aria-labelledby="logbook-title">
      <header className="card__header logbook__header">
        <div>
          <h2 id="logbook-title">
            {t('logbook.title')}
            <span className="logbook__name"> · {name}</span>
          </h2>
          <p className="muted">{t('logbook.subtitle')}</p>
        </div>
        {rows.length > 0 && (
          <button type="button" className="btn btn--primary btn--sm logbook__print" onClick={print}>
            {t('logbook.print')}
          </button>
        )}
      </header>

      {isDemoData && <p className="logbook__demo">{t('demo.banner')}</p>}

      {rows.length === 0 ? (
        <p className="card__pad muted">{t('logbook.empty')}</p>
      ) : (
        <div className="table-wrap">
          <table className="table table--stack">
            <thead>
              <tr>
                <th>{t('logbook.col.dates')}</th>
                <th>{t('logbook.col.tour')}</th>
                <th>{t('logbook.col.place')}</th>
                <th>{t('logbook.col.grade')}</th>
                <th className="num">{t('logbook.col.days')}</th>
                <th className="num">{t('logbook.col.people')}</th>
                <th>{t('logbook.col.coGuides')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => {
                const coGuides = a.participants
                  .filter((p) => p.role === 'leader' && p.memberId !== member.id)
                  .map((p) => personName(p, t('member.erased')))
                return (
                  <tr key={a.activityId}>
                    <td className="nowrap">{formatRange(a.startDate, a.endDate)}</td>
                    <td>
                      <Link to={`/activities/${a.activityId}`}>{a.title}</Link>
                      <span className="logbook__type">
                        <TypeTag type={a.type} />
                      </span>
                    </td>
                    <td data-label={t('logbook.col.place')}>
                      {a.location}, {countryName(a.countryCode)}
                    </td>
                    <td data-label={t('logbook.col.grade')}>{a.grade ?? '—'}</td>
                    <td data-label={t('logbook.col.days')} className="num">
                      {formatNumber(tourDays(a.startDate, a.endDate))}
                    </td>
                    <td data-label={t('logbook.col.people')} className="num">
                      {formatNumber(a.participants.filter((p) => p.role === 'participant').length)}
                    </td>
                    <td data-label={t('logbook.col.coGuides')}>{coGuides.length ? formatList(coGuides) : '—'}</td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={7}>
                  {tn('count.tours', rows.length)} · {tn('count.days', totalDays)} ·{' '}
                  {tn('count.participants', totalPeople)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
      <p className="logbook__generated muted">{t('logbook.generated', { date: formatDate(todayIso()) })}</p>
    </section>
  )
}
