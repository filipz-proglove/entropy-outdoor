import { Link } from 'react-router'
import { useBalances } from '../api/queries'
import { Avatar, Empty, PageHeader, QueryView } from '../components/ui'
import { useI18n } from '../i18n/I18nContext'

/** /reports/payments (admin, guide): everyone who still owes money. */
export function PaymentsPage() {
  const { t, formatMoney, formatDate } = useI18n()
  const balances = useBalances()
  const total = balances.data?.reduce((sum, b) => sum + b.member.balanceCents, 0) ?? 0

  return (
    <>
      <PageHeader
        title={t('payments.title')}
        subtitle={t('payments.subtitle')}
        actions={total > 0 && <span className="money money--owed money--large">{t('payments.total', { amount: formatMoney(total) })}</span>}
      />
      <div className="card table-wrap">
        <QueryView query={balances}>
          {(rows) =>
            rows.length === 0 ? (
              <Empty>{t('payments.empty')}</Empty>
            ) : (
              <table className="table table--stack">
                <thead>
                  <tr>
                    <th>{t('payments.col.member')}</th>
                    <th>{t('payments.col.tours')}</th>
                    <th className="num">{t('payments.col.owes')}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ member: m, items }) => {
                    const name = m.erased ? t('member.erased') : `${m.firstName} ${m.lastName}`
                    return (
                      <tr key={m.id}>
                        <td>
                          <div className="person">
                            <Avatar firstName={m.firstName || '?'} lastName={m.lastName} size={32} />
                            <div className="person__text">
                              {m.erased ? <strong>{name}</strong> : <Link to={`/members/${m.id}`}>{name}</Link>}
                              {m.archived && !m.erased && <span className="muted">{t('status.archived')}</span>}
                              {!m.erased && <span className="muted">{m.email}</span>}
                            </div>
                          </div>
                        </td>
                        <td data-label={t('payments.col.tours')}>
                          <ul className="owed-list">
                            {items.map((i) => (
                              <li key={i.activityId}>
                                <Link to={`/activities/${i.activityId}`}>{i.title}</Link>
                                <span className="muted">
                                  {formatDate(i.startDate)} · {formatMoney(i.owedCents)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </td>
                        <td data-label={t('payments.col.owes')} className="num">
                          <span className="money money--owed">{formatMoney(m.balanceCents)}</span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )
          }
        </QueryView>
      </div>
    </>
  )
}
