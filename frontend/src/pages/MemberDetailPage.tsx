import { Link, useNavigate, useParams } from 'react-router'
import { useMe, useMember, useMemberActivities } from '../api/queries'
import type { ActivityType, Member, MemberActivity } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { isStaff } from '../auth/roles'
import { Avatar, Empty, Loading, PageHeader, RoleBadge, StatTile, StatusBadge, TypeTag } from '../components/ui'
import { activityTypeLabels, formatDate, formatRange, todayIso } from '../lib/format'

/** /members/:id (staff) */
export function MemberDetailPage() {
  const { id } = useParams()
  const member = useMember(id!)
  if (member.isPending) return <Loading />
  if (!member.data) return <Empty>Member not found.</Empty>
  return <MemberProfile member={member.data} />
}

/** /me (any signed-in member) */
export function MyProfilePage() {
  const { user } = useAuth()
  const me = useMe(user!)
  if (me.isPending) return <Loading />
  if (!me.data) return <Empty>Profile not found.</Empty>
  return <MemberProfile member={me.data} self />
}

function MemberProfile({ member: m, self = false }: { member: Member; self?: boolean }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const history = useMemberActivities(m.id)
  const canOpenActivities = isStaff(user!.role)

  if (history.isPending) return <Loading />

  const today = todayIso()
  const past = (history.data ?? []).filter((a) => a.startDate <= today)
  const upcoming = (history.data ?? []).filter((a) => a.startDate > today)
  const led = past.filter((a) => a.role === 'leader').length
  const byType = past.reduce<Partial<Record<ActivityType, number>>>(
    (acc, a) => ({ ...acc, [a.type]: (acc[a.type] ?? 0) + 1 }),
    {},
  )
  const favourite = Object.entries(byType).sort((a, b) => b[1] - a[1])[0]?.[0] as ActivityType | undefined

  return (
    <>
      {!self && (
        <Link to="/members" className="back">
          ← Members
        </Link>
      )}
      <PageHeader title={self ? 'My profile' : `${m.firstName} ${m.lastName}`} />

      <div className="profile card">
        <Avatar firstName={m.firstName} lastName={m.lastName} size={64} />
        <div className="profile__main">
          <h2>
            {m.firstName} {m.lastName}
          </h2>
          <div className="profile__badges">
            <RoleBadge role={m.role} />
            <StatusBadge lastActivityDate={m.lastActivityDate} />
          </div>
        </div>
        <dl className="profile__facts">
          <div>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${m.email}`}>{m.email}</a>
            </dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{m.phone ?? '—'}</dd>
          </div>
          <div>
            <dt>Member since</dt>
            <dd>{formatDate(m.joinedAt)}</dd>
          </div>
        </dl>
      </div>

      <div className="stats-grid">
        <StatTile label="Tours done" value={past.length} />
        <StatTile label="Last activity" value={formatDate(m.lastActivityDate)} />
        <StatTile label="Most done" value={favourite ? activityTypeLabels[favourite] : '—'} />
        {m.role !== 'member' && <StatTile label="Tours led" value={led} />}
      </div>

      {upcoming.length > 0 && (
        <section className="card section-card">
          <header className="card__header">
            <h2>Signed up</h2>
          </header>
          <HistoryTable rows={upcoming} onOpen={canOpenActivities ? (aid) => navigate(`/activities/${aid}`) : undefined} />
        </section>
      )}

      <section className="card section-card">
        <header className="card__header">
          <h2>Activity history</h2>
        </header>
        {past.length === 0 ? (
          <Empty>No activities yet.</Empty>
        ) : (
          <HistoryTable rows={past} onOpen={canOpenActivities ? (aid) => navigate(`/activities/${aid}`) : undefined} />
        )}
      </section>
    </>
  )
}

function HistoryTable({
  rows,
  onOpen,
}: {
  rows: MemberActivity[]
  onOpen?: (activityId: string) => void
}) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Activity</th>
            <th>Type</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.activityId} className={onOpen ? 'is-clickable' : undefined} onClick={() => onOpen?.(a.activityId)}>
              <td className="nowrap">{formatRange(a.startDate, a.endDate)}</td>
              <td>
                <strong>{a.title}</strong>
                <span className="muted">{a.location}</span>
              </td>
              <td>
                <TypeTag type={a.type} />
              </td>
              <td>
                <RoleBadge role={a.role} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
