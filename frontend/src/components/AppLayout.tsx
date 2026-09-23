import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { isStaff } from '../auth/roles'
import { useI18n } from '../i18n/I18nContext'
import type { MessageKey } from '../i18n/messages'
import { WELCOME_KEY } from '../lib/session'
import { Logo } from './Logo'
import { Avatar, DemoBanner, LanguageSwitch } from './ui'

function readWelcome() {
  try {
    return sessionStorage.getItem(WELCOME_KEY) === '1'
  } catch {
    return false
  }
}

export function AppLayout() {
  const { user, signOut } = useAuth()
  const { t } = useI18n()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [welcome, setWelcome] = useState(readWelcome)
  const mainRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const firstRender = useRef(true)

  // Move focus to the page after in-app navigation, so keyboard and screen-reader
  // users start at the new content instead of the sidebar.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    mainRef.current?.focus()
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  if (!user) return null

  const nav: { to: string; label: MessageKey }[] = [
    ...(isStaff(user.role)
      ? [
          { to: '/dashboard', label: 'nav.dashboard' as const },
          { to: '/members', label: 'nav.members' as const },
          { to: '/activities', label: 'nav.activities' as const },
        ]
      : []),
    ...(user.role === 'admin' ? [{ to: '/reports/inactive', label: 'nav.inactive' as const }] : []),
    { to: '/me', label: 'nav.me' },
  ]
  // Members only have their own page: no menu to open, the controls sit in the top bar.
  const compact = nav.length === 1

  const dismissWelcome = () => {
    setWelcome(false)
    try {
      sessionStorage.removeItem(WELCOME_KEY)
    } catch {
      // ignore
    }
  }

  return (
    <div className="shell">
      <a href="#main" className="skip-link">
        {t('nav.skip')}
      </a>

      <aside className={`sidebar ${menuOpen ? 'is-open' : ''} ${compact ? 'sidebar--compact' : ''}`}>
        <div className="sidebar__top">
          <div className="sidebar__brand">
            <Logo />
            <div>
              <strong>Entropy</strong>
              <span>{t('brand.subtitle')}</span>
            </div>
          </div>
          {!compact && (
            <button
              ref={toggleRef}
              type="button"
              className="sidebar__toggle"
              aria-label={t('nav.toggle')}
              aria-expanded={menuOpen}
              aria-controls="sidebar-menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span />
              <span />
              <span />
            </button>
          )}
        </div>

        <div id="sidebar-menu" className="sidebar__menu">
          <nav className="sidebar__nav" aria-label={t('nav.main')}>
            {nav.map((item) => (
              <NavLink key={item.to} to={item.to} onClick={() => setMenuOpen(false)}>
                {t(item.label)}
              </NavLink>
            ))}
          </nav>

          <div className="sidebar__user">
            <Avatar firstName={user.firstName} lastName={user.lastName} />
            <div className="sidebar__who">
              <strong>
                {user.firstName} {user.lastName}
              </strong>
              <span>{t(`role.${user.role}`)}</span>
            </div>
            <div className="sidebar__actions">
              <button type="button" className="link-button" onClick={() => void signOut()}>
                {t('nav.signOut')}
              </button>
              <LanguageSwitch className="lang-switch--dark" />
            </div>
          </div>
        </div>
      </aside>

      <main id="main" ref={mainRef} tabIndex={-1} className="main">
        <DemoBanner />
        {welcome && (
          <section className="welcome" aria-labelledby="welcome-title">
            <div>
              <h2 id="welcome-title">{t('welcome.title', { name: user.firstName })}</h2>
              <p>{t('welcome.body')}</p>
            </div>
            <button type="button" className="btn btn--accent btn--sm" onClick={dismissWelcome}>
              {t('welcome.dismiss')}
            </button>
          </section>
        )}
        <Outlet />
      </main>
    </div>
  )
}
