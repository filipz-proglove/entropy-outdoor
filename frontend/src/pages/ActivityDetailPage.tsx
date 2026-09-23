import { Link, useParams } from 'react-router'
import { useActivity } from '../api/queries'
import { Empty, Loading, PageHeader, RoleBadge, TypeTag } from '../components/ui'
import { formatRange } from '../lib/format'

export function ActivityDetailPage() {
  const { id } = useParams()
  const { data: activity, isPending } = useActivity(id!)

  if (isPending) return <Loading />
  if (!activity) return <Empty>Activity not found.</Empty>

  const participants = [...activity.participants].sort((a, b) =>
    a.role === b.role ? a.name.localeCompare(b.name) : a.role === 'leader' ? -1 : 1,
  )

  return (
    <>
      <Link to="/activities" className="back">
        ← Activities
      </Link>
      <PageHeader title={activity.title} subtitle={<TypeTag type={activity.type} />} />

      <div className="card facts-card">
        <dl className="facts">
          <div>
            <dt>When</dt>
            <dd>{formatRange(activity.startDate, activity.endDate)}</dd>
          </div>
          <div>
            <dt>Where</dt>
            <dd>
              {activity.location}, {activity.country}
            </dd>
          </div>
          {activity.grade && (
            <div>
              <dt>Grade</dt>
              <dd>{activity.grade}</dd>
            </div>
          )}
          <div>
            <dt>Group size</dt>
            <dd>{activity.participants.length}</dd>
          </div>
        </dl>
      </div>

      <section className="card section-card">
        <header className="card__header">
          <h2>Participants</h2>
        </header>
        <ul className="list">
          {participants.map((p) => (
            <li key={p.memberId}>
              <Link to={`/members/${p.memberId}`} className="list__row">
                <strong>{p.name}</strong>
                <RoleBadge role={p.role} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
