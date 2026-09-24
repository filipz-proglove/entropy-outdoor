import { Link } from 'react-router'
import { useActivities, useBalances, useMembers } from '../api/queries'
import type { Activity } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { PageHeader, QueryView, StatTile, TypeTag } from '../components/ui'
import { useI18n } from '../i18n/I18nContext'
import { INACTIVE_AFTER_MONTHS, memberStatus, todayIso } from '../lib/format'
import { personName } from '../lib/people'

export function DashboardPage() {
  const { user } = useAuth()
  const { t, tn, formatNumber, formatMoney } = useI18n()
  const members = useMembers()
  const activities = useActivities()
  const balances = useBalances()
  const outstanding = balances.data?.reduce((sum, b) => sum + b.member.balanceCents, 0)

  return (
    <>
      <PageHeader title={t('dashboard.greeting', { name: user!.firstName })} subtitle={t('dashboard.subtitle')} />
      <QueryView query={members}>
        {(memberList) => (
          <QueryView query={activities}>
            {(activityList) => {
              const today = todayIso()
              const year = today.slice(0, 4)
              const upcoming = activityList.filter((a) => a.startDate > today).reverse()
              const recent = activityList.filter((a) => a.startDate <= today).slice(0, 5)
              const inactive = memberList.filter((m) => memberStatus(m) === 'inactive').length

              return (
                <>
                  <div className="stats-grid">
                    <StatTile label={t('dashboard.members')} value={formatNumber(memberList.length)} to="/members" />
                    <StatTile
                      label={t('dashboard.activitiesIn', { year })}
                      value={formatNumber(activityList.filter((a) => a.startDate.startsWith(year)).length)}
                      to="/activities"
                    />
                    <StatTile
                      label={t('dashboard.upcoming')}
                      value={formatNumber(upcoming.length)}
                      to="/activities?when=upcoming"
                    />
                    <StatTile
                      label={t('dashboard.inactive')}
                      value={formatNumber(inactive)}
                      hint={tn('dashboard.inactiveHint', INACTIVE_AFTER_MONTHS)}
                      to={user!.role === 'admin' ? '/reports/inactive' : '/members?status=inactive'}
                    />
                    <StatTile
                      label={t('money.outstandingTile')}
                      value={outstanding === undefined ? '…' : outstanding > 0 ? formatMoney(outstanding) : '—'}
                      hint={balances.data && balances.data.length > 0 ? tn('money.membersOwing', balances.data.length) : undefined}
                      to="/reports/payments"
                    />
                  </div>

                  <div className="two-col">
                    <section className="card">
                      <header className="card__header">
                        <h2>{t('dashboard.upcoming')}</h2>
                      </header>
                      <ActivityList items={upcoming} empty={t('dashboard.noUpcoming')} />
                    </section>
                    <section className="card">
                      <header className="card__header">
                        <h2>{t('dashboard.recent')}</h2>
                        <Link to="/activities">{t('dashboard.viewAll')}</Link>
                      </header>
                      <ActivityList items={recent} empty={t('dashboard.noRecent')} />
                    </section>
                  </div>
                </>
              )
            }}
          </QueryView>
        )}
      </QueryView>
    </>
  )
}

function ActivityList({ items, empty }: { items: Activity[]; empty: string }) {
  const { t, tn, formatRange, formatList } = useI18n()
  if (items.length === 0) return <p className="muted card__pad">{empty}</p>
  return (
    <ul className="list">
      {items.map((a) => {
        const guides = a.participants.filter((p) => p.role === 'leader').map((p) => personName(p, t('member.erased')))
        return (
          <li key={a.id}>
            <Link to={`/activities/${a.id}`} className="list__row">
              <div className="list__main">
                <strong>{a.title}</strong>
                <span className="muted">
                  {formatRange(a.startDate, a.endDate)} · {tn('dashboard.people', a.participants.length)} ·{' '}
                  {tn('tour.guides', guides.length, { names: formatList(guides) })}
                </span>
              </div>
              <TypeTag type={a.type} />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
