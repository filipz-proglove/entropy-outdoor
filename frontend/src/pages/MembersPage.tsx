import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useMembers } from '../api/queries'
import type { Role } from '../api/types'
import { Avatar, Empty, Loading, PageHeader, RoleBadge, StatusBadge } from '../components/ui'
import { formatDate, isInactive, roleLabels } from '../lib/format'

type StatusFilter = 'all' | 'active' | 'inactive'

export function MembersPage() {
  const { data, isPending } = useMembers()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [role, setRole] = useState<Role | 'all'>('all')
  const [status, setStatus] = useState<StatusFilter>('all')

  if (isPending || !data) return <Loading />

  const q = query.trim().toLowerCase()
  const rows = data.filter(
    (m) =>
      (!q || `${m.firstName} ${m.lastName} ${m.email}`.toLowerCase().includes(q)) &&
      (role === 'all' || m.role === role) &&
      (status === 'all' || isInactive(m.lastActivityDate) === (status === 'inactive')),
  )

  return (
    <>
      <PageHeader title="Members" subtitle={`${data.length} members in the community`} />

      <div className="toolbar">
        <input
          className="input toolbar__search"
          type="search"
          placeholder="Search by name or email"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select className="input" value={role} onChange={(e) => setRole(e.target.value as Role | 'all')}>
          <option value="all">All roles</option>
          {(Object.keys(roleLabels) as Role[]).map((r) => (
            <option key={r} value={r}>
              {roleLabels[r]}
            </option>
          ))}
        </select>
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)}>
          <option value="all">Any status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="card table-wrap">
        {rows.length === 0 ? (
          <Empty>No members match.</Empty>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th className="num">Activities</th>
                <th>Last activity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id} className="is-clickable" onClick={() => navigate(`/members/${m.id}`)}>
                  <td>
                    <div className="person">
                      <Avatar firstName={m.firstName} lastName={m.lastName} size={32} />
                      <div>
                        <Link to={`/members/${m.id}`} onClick={(e) => e.stopPropagation()}>
                          {m.firstName} {m.lastName}
                        </Link>
                        <span className="muted">{m.email}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <RoleBadge role={m.role} />
                  </td>
                  <td className="num">{m.activityCount}</td>
                  <td>{formatDate(m.lastActivityDate)}</td>
                  <td>
                    <StatusBadge lastActivityDate={m.lastActivityDate} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
