import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { isStaff } from '../auth/roles'
import { roleLabels } from '../lib/format'
import { Logo } from './Logo'
import { Avatar } from './ui'

export function AppLayout() {
  const { user, signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  if (!user) return null

  const nav = [
    ...(isStaff(user.role)
      ? [
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/members', label: 'Members' },
          { to: '/activities', label: 'Activities' },
        ]
      : []),
    ...(user.role === 'admin' ? [{ to: '/reports/inactive', label: 'Inactive members' }] : []),
    { to: '/me', label: 'My profile' },
  ]

  return (
    <div className="shell">
      <aside className={`sidebar ${menuOpen ? 'is-open' : ''}`}>
        <div className="sidebar__top">
          <div className="sidebar__brand">
            <Logo />
            <div>
              <strong>Entropy</strong>
              <span>Outdoor Community</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar__toggle"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        <nav className="sidebar__nav" aria-label="Main">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} onClick={() => setMenuOpen(false)}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__user">
          <Avatar firstName={user.firstName} lastName={user.lastName} />
          <div>
            <strong>
              {user.firstName} {user.lastName}
            </strong>
            <span>{roleLabels[user.role]}</span>
          </div>
          <button type="button" className="link-button" onClick={signOut}>
            Sign out
          </button>
        </div>
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}
