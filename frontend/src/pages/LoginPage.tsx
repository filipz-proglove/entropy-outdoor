import { useState, type FormEvent, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth, type SignInStep } from '../auth/AuthContext'
import { Logo } from '../components/Logo'
import { Loading } from '../components/ui'

type Mode = 'signIn' | 'newPassword' | 'forgot' | 'reset'

const intro: Record<Mode, string> = {
  signIn: 'Sign in to see your tours, or manage members and activities.',
  newPassword: 'Welcome! Choose your own password to finish setting up your account.',
  forgot: "Enter your email and we'll send you a code to reset your password.",
  reset: 'Check your email for a code, then choose a new password.',
}

function errorMessage(err: unknown) {
  const name = (err as { name?: string })?.name
  switch (name) {
    case 'NotAuthorizedException':
    case 'UserNotFoundException':
      return 'Wrong email or password.'
    case 'InvalidPasswordException':
      return 'Password must be at least 10 characters and include a lowercase letter and a number.'
    case 'CodeMismatchException':
      return 'That code is not correct.'
    case 'ExpiredCodeException':
      return 'That code has expired. Request a new one.'
    case 'LimitExceededException':
    case 'TooManyRequestsException':
      return 'Too many attempts. Please wait a few minutes and try again.'
    default:
      return (err as Error)?.message || 'Something went wrong. Please try again.'
  }
}

export function LoginPage() {
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState<Mode>('signIn')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (auth.status === 'loading') return <Loading />
  if (auth.user) return <Navigate to="/" replace />

  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const go = (next: Mode) => {
    setMode(next)
    setPassword('')
    setCode('')
    setError('')
  }

  const afterSignIn = (step: SignInStep) => {
    if (step === 'done') navigate(from, { replace: true })
    else if (step === 'newPassword') go('newPassword')
    else {
      go('forgot')
      setNotice('You need to reset your password before signing in.')
    }
  }

  const run = (action: () => Promise<void>) => async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const forms: Record<Mode, ReactNode> = {
    signIn: (
      <form onSubmit={run(async () => afterSignIn(await auth.signIn(email, password)))} className="form">
        <EmailField value={email} onChange={setEmail} />
        <PasswordField label="Password" value={password} onChange={setPassword} autoComplete="current-password" />
        <Submit busy={busy}>Sign in</Submit>
        <button type="button" className="link-button" onClick={() => go('forgot')}>
          Forgot password?
        </button>
      </form>
    ),
    newPassword: (
      <form onSubmit={run(async () => afterSignIn(await auth.completeNewPassword(password)))} className="form">
        <PasswordField label="New password" value={password} onChange={setPassword} autoComplete="new-password" />
        <Submit busy={busy}>Set password</Submit>
      </form>
    ),
    forgot: (
      <form
        onSubmit={run(async () => {
          await auth.requestPasswordReset(email)
          go('reset')
          setNotice('')
        })}
        className="form"
      >
        <EmailField value={email} onChange={setEmail} />
        <Submit busy={busy}>Send code</Submit>
        <button type="button" className="link-button" onClick={() => go('signIn')}>
          Back to sign in
        </button>
      </form>
    ),
    reset: (
      <form
        onSubmit={run(async () => {
          await auth.confirmPasswordReset(email, code, password)
          go('signIn')
          setNotice('Password changed. You can sign in now.')
        })}
        className="form"
      >
        <label className="field">
          <span>Code</span>
          <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" required />
        </label>
        <PasswordField label="New password" value={password} onChange={setPassword} autoComplete="new-password" />
        <Submit busy={busy}>Change password</Submit>
        <button type="button" className="link-button" onClick={() => go('forgot')}>
          Send a new code
        </button>
      </form>
    ),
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
        <p className="login__lead">{intro[mode]}</p>
        {notice && <p className="form__notice">{notice}</p>}
        {error && <p className="form__error">{error}</p>}
        {forms[mode]}
      </div>
      <p className="login__footer">Entropy always increases with time.</p>
    </div>
  )
}

function EmailField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="field">
      <span>Email</span>
      <input
        type="email"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="you@example.com"
        autoComplete="username"
        required
      />
    </label>
  )
}

function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  autoComplete: string
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="password" value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} required />
    </label>
  )
}

function Submit({ busy, children }: { busy: boolean; children: ReactNode }) {
  return (
    <button type="submit" className="btn btn--accent" disabled={busy}>
      {busy ? 'Please wait…' : children}
    </button>
  )
}
