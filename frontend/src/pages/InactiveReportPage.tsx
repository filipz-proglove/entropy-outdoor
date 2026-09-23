import { useState } from 'react'
import { Link } from 'react-router'
import { useInactiveMembers } from '../api/queries'
import { Avatar, Empty, Loading, PageHeader } from '../components/ui'
import { formatDate, monthsAgoIso } from '../lib/format'

const periods = [3, 6, 12, 24]

export function InactiveReportPage() {
  const [months, setMonths] = useState(6)
  const since = monthsAgoIso(months)
  const { data, isPending } = useInactiveMembers(since)

  const emails = data?.map((m) => m.email).join(', ') ?? ''

  return (
    <>
      <PageHeader
        title="Inactive members"
        subtitle="Members without an activity in the chosen period: good people to invite back."
        actions={
          data &&
          data.length > 0 && (
            <a className="btn btn--primary btn--sm" href={`mailto:?bcc=${encodeURIComponent(emails)}`}>
              Email all ({data.length})
            </a>
          )
        }
      />

      <div className="toolbar">
        <div className="chips" role="group" aria-label="Inactive for">
          {periods.map((p) => (
            <button
              key={p}
              type="button"
              className={`chip ${months === p ? 'is-active' : ''}`}
              aria-pressed={months === p}
              onClick={() => setMonths(p)}
            >
              {p} months
            </button>
          ))}
        </div>
        <span className="muted">No activity since {formatDate(since)}</span>
      </div>

      <div className="card table-wrap">
        {isPending || !data ? (
          <Loading />
        ) : data.length === 0 ? (
          <Empty>Everyone has been out recently. 🎉</Empty>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Last activity</th>
                <th>Member since</th>
              </tr>
            </thead>
            <tbody>
              {data.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div className="person">
                      <Avatar firstName={m.firstName} lastName={m.lastName} size={32} />
                      <Link to={`/members/${m.id}`}>
                        {m.firstName} {m.lastName}
                      </Link>
                    </div>
                  </td>
                  <td>
                    <a href={`mailto:${m.email}`}>{m.email}</a>
                  </td>
                  <td>{m.lastActivityDate ? formatDate(m.lastActivityDate) : <span className="muted">Never</span>}</td>
                  <td>{formatDate(m.joinedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
