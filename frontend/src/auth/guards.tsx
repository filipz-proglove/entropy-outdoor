import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import type { Role } from '../api/types'
import { Loading } from '../components/ui'
import { useAuth } from './AuthContext'

// UI-only gating; the API enforces the same rules from the Cognito JWT.
export function RequireAuth({ children, roles }: { children: ReactNode; roles?: Role[] }) {
  const { status, user } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <Loading />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

export function HomeRedirect() {
  const { status, user } = useAuth()
  if (status === 'loading') return <Loading />
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={user.role === 'member' ? '/me' : '/dashboard'} replace />
}
