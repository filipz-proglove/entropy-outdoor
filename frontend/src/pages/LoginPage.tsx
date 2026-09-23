import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { demoAccounts } from '../api/mockApi'
import { useAuth } from '../auth/AuthContext'
import { Logo } from '../components/Logo'

export function LoginPage() {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/" replace />

  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const ok = await signIn(email)
    setBusy(false)
    if (ok) navigate(from, { replace: true })
    else setError('No member with that email.')
  }

  return (
    <div className="login">
      <div className="login__panel">
        <div className="login__brand">
          <Logo size={48} />
          <div>
            <strong>Entropy</strong>
            <span>Outdoor Community</span>
          </div>
        </div>

        <h1>
          Adventure. Safety. <span className="text-accent">Community.</span>
        </h1>
        <p className="login__lead">Sign in to see your tours, or manage members and activities.</p>

        <form onSubmit={submit} className="form">
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>
          {error && <p className="form__error">{error}</p>}
          <button type="submit" className="btn btn--accent" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="login__demo">
          <span>Demo accounts (until Cognito is connected):</span>
          <div>
            {demoAccounts.map((a) => (
              <button key={a.email} type="button" className="chip" onClick={() => setEmail(a.email)}>
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className="login__footer">Entropy always increases with time.</p>
    </div>
  )
}
