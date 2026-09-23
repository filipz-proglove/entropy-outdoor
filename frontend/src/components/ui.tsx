import type { ReactNode } from 'react'
import type { ActivityType, ParticipantRole, Role } from '../api/types'
import { activityTypeLabels, isInactive, roleLabels } from '../lib/format'

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  )
}

export function TypeTag({ type }: { type: ActivityType }) {
  return <span className={`tag tag--${type}`}>{activityTypeLabels[type]}</span>
}

export function RoleBadge({ role }: { role: Role | ParticipantRole }) {
  const label = role === 'leader' ? 'Leader' : role === 'participant' ? 'Participant' : roleLabels[role]
  return <span className={`badge badge--${role}`}>{label}</span>
}

export function StatusBadge({ lastActivityDate }: { lastActivityDate?: string }) {
  return isInactive(lastActivityDate) ? (
    <span className="badge badge--inactive">Inactive</span>
  ) : (
    <span className="badge badge--active">Active</span>
  )
}

export function Avatar({ firstName, lastName, size = 36 }: { firstName: string; lastName: string; size?: number }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">
      {firstName[0]}
      {lastName[0]}
    </span>
  )
}

export function Loading() {
  return <div className="state">Loading…</div>
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="state">{children}</div>
}

export function StatTile({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="stat card">
      <span className="stat__label">{label}</span>
      <strong className="stat__value">{value}</strong>
      {hint && <span className="stat__hint">{hint}</span>}
    </div>
  )
}
