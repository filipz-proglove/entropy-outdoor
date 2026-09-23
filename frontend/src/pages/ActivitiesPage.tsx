import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useActivities } from '../api/queries'
import type { ActivityType } from '../api/types'
import { Empty, Loading, PageHeader, TypeTag } from '../components/ui'
import { activityTypeLabels, formatRange, todayIso } from '../lib/format'

type When = 'all' | 'upcoming' | 'past'

export function ActivitiesPage() {
  const { data, isPending } = useActivities()
  const navigate = useNavigate()
  const [type, setType] = useState<ActivityType | 'all'>('all')
  const [when, setWhen] = useState<When>('all')

  if (isPending || !data) return <Loading />

  const today = todayIso()
  const rows = data.filter(
    (a) =>
      (type === 'all' || a.type === type) &&
      (when === 'all' || (when === 'upcoming' ? a.startDate > today : a.startDate <= today)),
  )

  return (
    <>
      <PageHeader title="Activities" subtitle="Hikes, ferratas, canyons and rides." />

      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filter by type">
          {(['all', ...Object.keys(activityTypeLabels)] as (ActivityType | 'all')[]).map((t) => (
            <button
              key={t}
              type="button"
              className={`chip ${type === t ? 'is-active' : ''}`}
              aria-pressed={type === t}
              onClick={() => setType(t)}
            >
              {t === 'all' ? 'All' : activityTypeLabels[t]}
            </button>
          ))}
        </div>
        <select className="input" value={when} onChange={(e) => setWhen(e.target.value as When)}>
          <option value="all">Past & upcoming</option>
          <option value="upcoming">Upcoming</option>
          <option value="past">Past</option>
        </select>
      </div>

      <div className="card table-wrap">
        {rows.length === 0 ? (
          <Empty>No activities match.</Empty>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Activity</th>
                <th>Type</th>
                <th>Leader</th>
                <th className="num">People</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id} className="is-clickable" onClick={() => navigate(`/activities/${a.id}`)}>
                  <td className="nowrap">
                    {formatRange(a.startDate, a.endDate)}
                    {a.startDate > today && <span className="badge badge--upcoming">Upcoming</span>}
                  </td>
                  <td>
                    <Link to={`/activities/${a.id}`} onClick={(e) => e.stopPropagation()}>
                      {a.title}
                    </Link>
                    <span className="muted">
                      {a.location}, {a.country}
                    </span>
                  </td>
                  <td>
                    <TypeTag type={a.type} />
                  </td>
                  <td>{a.participants.find((p) => p.role === 'leader')?.name ?? '—'}</td>
                  <td className="num">{a.participants.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
