import { Link } from 'react-router'
import { useActivities, useMembers } from '../api/queries'
import type { Activity } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { Loading, PageHeader, StatTile, TypeTag } from '../components/ui'
import { formatRange, isInactive, todayIso } from '../lib/format'

export function DashboardPage() {
  const { user } = useAuth()
  const members = useMembers()
  const activities = useActivities()

  if (!members.data || !activities.data) return <Loading />

  const today = todayIso()
  const year = today.slice(0, 4)
  const upcoming = activities.data.filter((a) => a.startDate > today).reverse()
  const recent = activities.data.filter((a) => a.startDate <= today).slice(0, 5)
  const inactive = members.data.filter((m) => isInactive(m.lastActivityDate)).length

  return (
    <>
      <PageHeader title={`Hi, ${user!.firstName}`} subtitle="Here's what's happening in the community." />

      <div className="stats-grid">
        <StatTile label="Members" value={members.data.length} />
        <StatTile
          label={`Activities in ${year}`}
          value={activities.data.filter((a) => a.startDate.startsWith(year)).length}
        />
        <StatTile label="Upcoming" value={upcoming.length} />
        <StatTile label="Inactive members" value={inactive} hint="No activity in 6+ months" />
      </div>

      <div className="two-col">
        <section className="card">
          <header className="card__header">
            <h2>Upcoming</h2>
          </header>
          <ActivityList items={upcoming} empty="Nothing scheduled." />
        </section>
        <section className="card">
          <header className="card__header">
            <h2>Recent activities</h2>
            <Link to="/activities">View all</Link>
          </header>
          <ActivityList items={recent} empty="No activities yet." />
        </section>
      </div>
    </>
  )
}

function ActivityList({ items, empty }: { items: Activity[]; empty: string }) {
  if (items.length === 0) return <p className="muted card__pad">{empty}</p>
  return (
    <ul className="list">
      {items.map((a) => (
        <li key={a.id}>
          <Link to={`/activities/${a.id}`} className="list__row">
            <div>
              <strong>{a.title}</strong>
              <span className="muted">
                {formatRange(a.startDate, a.endDate)} · {a.participants.length} people
              </span>
            </div>
            <TypeTag type={a.type} />
          </Link>
        </li>
      ))}
    </ul>
  )
}
