import { Link, useParams } from 'react-router'
import { useActivity, useMe } from '../api/queries'
import type { Participant } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { isStaff } from '../auth/roles'
import { Avatar, BackLink, Empty, Loading, PageHeader, QueryView, TypeTag } from '../components/ui'
import { useI18n } from '../i18n/I18nContext'
import { tourDays } from '../lib/format'

export function ActivityDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { t, tn, formatRange, formatNumber, formatList, countryName, locale } = useI18n()
  const query = useActivity(id!)
  const staff = isStaff(user!.role)
  // Members may open only the tours they were on (the API enforces the same rule).
  const me = useMe(user!)

  return (
    <>
      {staff ? (
        <BackLink to="/activities">{t('activity.back')}</BackLink>
      ) : (
        <BackLink to="/me">{t('nav.me')}</BackLink>
      )}
      <QueryView query={query}>
        {(activity) => {
          if (!staff && !me.data) return <Loading />
          const allowed = activity && (staff || activity.participants.some((p) => p.memberId === me.data?.id))
          if (!activity || !allowed) return <Empty>{t('activity.notFound')}</Empty>

          const byName = (a: Participant, b: Participant) => a.name.localeCompare(b.name, locale)
          const guides = activity.participants.filter((p) => p.role === 'leader').sort(byName)
          const crew = activity.participants.filter((p) => p.role === 'participant').sort(byName)

          return (
            <>
              <PageHeader
                title={activity.title}
                subtitle={
                  <span className="tour-lead">
                    <TypeTag type={activity.type} />
                    <strong>{tn('tour.guides', guides.length, { names: formatList(guides.map((g) => g.name)) })}</strong>
                  </span>
                }
              />

              <div className="card facts-card">
                <dl className="facts">
                  <div>
                    <dt>{t('activity.when')}</dt>
                    <dd>
                      {formatRange(activity.startDate, activity.endDate)} ·{' '}
                      {tn('count.days', tourDays(activity.startDate, activity.endDate))}
                    </dd>
                  </div>
                  <div>
                    <dt>{t('activity.where')}</dt>
                    <dd>
                      {activity.location}, {countryName(activity.countryCode)}
                    </dd>
                  </div>
                  {activity.grade && (
                    <div>
                      <dt>{t('activity.grade')}</dt>
                      <dd>{activity.grade}</dd>
                    </div>
                  )}
                  <div>
                    <dt>{t('activity.crew')}</dt>
                    <dd>
                      {t('activity.group', {
                        participants: tn('count.participants', crew.length),
                        guides: tn('count.guides', guides.length),
                      })}
                    </dd>
                  </div>
                </dl>
                {activity.notes && (
                  <div className="facts-card__notes">
                    <h2>{t('activity.notes')}</h2>
                    <p>{activity.notes}</p>
                  </div>
                )}
              </div>

              <div className="two-col">
                <PeopleList title={t('activities.col.leader')} people={guides} linkable={staff} />
                <PeopleList title={`${t('activity.crew')} (${formatNumber(crew.length)})`} people={crew} linkable={staff} />
              </div>
            </>
          )
        }}
      </QueryView>
    </>
  )
}

function PeopleList({ title, people, linkable }: { title: string; people: Participant[]; linkable: boolean }) {
  return (
    <section className="card">
      <header className="card__header">
        <h2>{title}</h2>
      </header>
      <ul className="list">
        {people.map((p) => {
          const [first = '', ...rest] = p.name.split(' ')
          const content = (
            <>
              <Avatar firstName={first} lastName={rest.join(' ')} size={32} />
              <strong className="list__main">{p.name}</strong>
            </>
          )
          return (
            <li key={p.memberId}>
              {linkable ? (
                <Link to={`/members/${p.memberId}`} className="list__row list__row--person">
                  {content}
                </Link>
              ) : (
                <div className="list__row list__row--person list__row--static">{content}</div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
