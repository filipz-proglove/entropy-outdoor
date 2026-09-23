import { Link, useNavigate, useParams } from 'react-router'
import { useMe, useMember, useMemberActivities } from '../api/queries'
import type { Member, MemberActivity } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { GuideLogbook } from '../components/GuideLogbook'
import { TourEntry, TourTimeline } from '../components/TourTimeline'
import {
  Avatar,
  BackLink,
  Empty,
  PageHeader,
  QueryView,
  RoleBadge,
  StatTile,
  StatusBadge,
  TypeTag,
} from '../components/ui'
import { useI18n } from '../i18n/I18nContext'
import { todayIso, tourDays } from '../lib/format'

/** /members/:id (staff) */
export function MemberDetailPage() {
  const { id } = useParams()
  const { t } = useI18n()
  const member = useMember(id!)
  return (
    <>
      <BackLink to="/members">{t('member.back')}</BackLink>
      <QueryView query={member}>
        {(m) => (m ? <MemberProfile member={m} /> : <Empty>{t('member.notFound')}</Empty>)}
      </QueryView>
    </>
  )
}

/** /me (any signed-in member): their own logbook */
export function MyProfilePage() {
  const { user } = useAuth()
  const me = useMe(user!)
  return <QueryView query={me}>{(m) => <MemberProfile member={m} self />}</QueryView>
}

function MemberProfile({ member: m, self = false }: { member: Member; self?: boolean }) {
  const { t, formatDate, formatNumber } = useI18n()
  const history = useMemberActivities(m.id)
  const fullName = `${m.firstName} ${m.lastName}`.trim()
  const isGuide = m.role !== 'member'

  return (
    <>
      <PageHeader title={fullName} subtitle={self ? t('member.yourLogbook') : undefined} />

      <div className="profile card">
        <Avatar firstName={m.firstName} lastName={m.lastName} size={64} />
        <div className="profile__badges">
          <RoleBadge role={m.role} />
          {/* Status is an organizer's lens; members don't get labelled about themselves. */}
          {!self && <StatusBadge member={m} />}
        </div>
        <dl className="profile__facts">
          <div>
            <dt>{t('member.email')}</dt>
            <dd>
              <a href={`mailto:${m.email}`}>{m.email}</a>
            </dd>
          </div>
          <div>
            <dt>{t('member.phone')}</dt>
            <dd>{m.phone ? <a href={`tel:${m.phone.replace(/\s/g, '')}`}>{m.phone}</a> : '—'}</dd>
          </div>
          <div>
            <dt>{t('member.since')}</dt>
            <dd>{formatDate(m.joinedAt)}</dd>
          </div>
          {!self && (
            <div>
              <dt>{t('members.col.last')}</dt>
              <dd>{formatDate(m.lastActivityDate)}</dd>
            </div>
          )}
        </dl>
      </div>

      <QueryView query={history}>
        {(rows) => {
          const today = todayIso()
          const past = rows.filter((a) => a.startDate <= today)
          // Soonest first.
          const upcoming = rows.filter((a) => a.startDate > today).reverse()
          const led = past.filter((a) => a.role === 'leader')
          const days = past.reduce((sum, a) => sum + tourDays(a.startDate, a.endDate), 0)
          const countries = new Set(past.map((a) => a.countryCode)).size

          const stats = past.length > 0 && (
            <div className="stats-grid">
              <StatTile label={t('member.tours')} value={formatNumber(past.length)} />
              <StatTile label={t('member.daysOut')} value={formatNumber(days)} />
              <StatTile label={t('member.countries')} value={formatNumber(countries)} />
              {isGuide && <StatTile label={t('member.toursLed')} value={formatNumber(led.length)} to="#logbook" />}
            </div>
          )

          if (self) {
            const [next, ...later] = upcoming
            return (
              <>
                {next && (
                  <section className="next-up" aria-labelledby="next-up-title">
                    <h2 id="next-up-title" className="next-up__label">
                      {t('member.nextUp')}
                    </h2>
                    <TourEntry entry={next} memberId={m.id} />
                    {later.length > 0 && (
                      <div className="next-up__later">
                        <h3>{t('member.comingUp')}</h3>
                        {later.map((e) => (
                          <TourEntry key={e.activityId} entry={e} memberId={m.id} />
                        ))}
                      </div>
                    )}
                  </section>
                )}
                {stats}
                {past.length === 0 ? (
                  <section className="logbook-empty">
                    <h2>{t('member.emptyTitle')}</h2>
                    <p>{t('member.emptyBody')}</p>
                  </section>
                ) : (
                  <TourTimeline entries={past} memberId={m.id} />
                )}
                {isGuide && <GuideLogbook member={m} led={led} />}
              </>
            )
          }

          return (
            <>
              {stats}
              {upcoming.length > 0 && (
                <section className="card section-card">
                  <header className="card__header">
                    <h2>{t('member.comingUp')}</h2>
                  </header>
                  <HistoryTable rows={upcoming} />
                </section>
              )}
              <section className="card section-card">
                <header className="card__header">
                  <h2>{t('member.tours')}</h2>
                </header>
                {past.length === 0 ? <Empty>{t('member.noTours')}</Empty> : <HistoryTable rows={past} />}
              </section>
              {(isGuide || led.length > 0) && <GuideLogbook member={m} led={led} />}
            </>
          )
        }}
      </QueryView>
    </>
  )
}

function HistoryTable({ rows }: { rows: MemberActivity[] }) {
  const { t, formatRange, countryName } = useI18n()
  const navigate = useNavigate()
  return (
    <div className="table-wrap">
      <table className="table table--stack">
        <thead>
          <tr>
            <th>{t('member.col.date')}</th>
            <th>{t('member.col.activity')}</th>
            <th>{t('member.col.type')}</th>
            <th>{t('member.col.role')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.activityId} className="is-clickable" onClick={() => navigate(`/activities/${a.activityId}`)}>
              <td className="nowrap">{formatRange(a.startDate, a.endDate)}</td>
              <td>
                <Link to={`/activities/${a.activityId}`} onClick={(e) => e.stopPropagation()}>
                  {a.title}
                </Link>
                <span className="muted">
                  {a.location}, {countryName(a.countryCode)}
                </span>
              </td>
              <td data-label={t('member.col.type')}>
                <TypeTag type={a.type} />
              </td>
              <td data-label={t('member.col.role')}>
                <RoleBadge role={a.role} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
