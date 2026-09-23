import { useState, type FormEvent, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth, type SignInStep } from '../auth/AuthContext'
import { Logo } from '../components/Logo'
import { LanguageSwitch, Loading } from '../components/ui'
import { useI18n } from '../i18n/I18nContext'
import type { MessageKey } from '../i18n/messages'
import { WELCOME_KEY } from '../lib/session'
import { usePageTitle } from '../lib/usePageTitle'

type Mode = 'signIn' | 'newPassword' | 'forgot' | 'reset'

const intro: Record<Mode, MessageKey> = {
  signIn: 'login.intro.signIn',
  newPassword: 'login.intro.newPassword',
  forgot: 'login.intro.forgot',
  reset: 'login.intro.reset',
}

function errorKey(err: unknown): MessageKey {
  const name = (err as { name?: string })?.name
  switch (name) {
    case 'NotAuthorizedException':
    case 'UserNotFoundException':
      return 'login.error.credentials'
    case 'InvalidPasswordException':
      return 'login.error.password'
    case 'CodeMismatchException':
      return 'login.error.code'
    case 'ExpiredCodeException':
      return 'login.error.expired'
    case 'LimitExceededException':
    case 'TooManyRequestsException':
      return 'login.error.limit'
    case 'NetworkError':
      return 'login.error.network'
    default:
      return navigator.onLine ? 'login.error.generic' : 'login.error.network'
  }
}

export function LoginPage() {
  const auth = useAuth()
  const { t } = useI18n()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState<Mode>('signIn')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [notice, setNotice] = useState<MessageKey | null>(null)
  const [error, setError] = useState<MessageKey | null>(null)
  const [busy, setBusy] = useState(false)
  usePageTitle(t('login.pageTitle'))

  if (auth.status === 'loading') return <Loading />
  if (auth.user) return <Navigate to="/" replace />

  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const go = (next: Mode) => {
    setMode(next)
    setPassword('')
    setCode('')
    setError(null)
  }

  const afterSignIn = (step: SignInStep, firstPassword = false) => {
    if (step === 'done') {
      if (firstPassword) {
        try {
          sessionStorage.setItem(WELCOME_KEY, '1')
        } catch {
          // no welcome note then
        }
      }
      navigate(from, { replace: true })
    }
    else if (step === 'newPassword') go('newPassword')
    else {
      go('forgot')
      setNotice('login.notice.mustReset')
    }
  }

  const run = (action: () => Promise<void>) => async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await action()
    } catch (err) {
      setError(errorKey(err))
    } finally {
      setBusy(false)
    }
  }

  const forms: Record<Mode, ReactNode> = {
    signIn: (
      <form onSubmit={run(async () => afterSignIn(await auth.signIn(email, password)))} className="form">
        <EmailField invalid={error !== null} label={t('login.email')} value={email} onChange={setEmail} />
        <PasswordField invalid={error !== null} label={t('login.password')} value={password} onChange={setPassword} autoComplete="current-password" />
        <Submit busy={busy} busyLabel={t('login.busy')}>{t('login.submit.signIn')}</Submit>
        <button type="button" className="link-button" onClick={() => go('forgot')}>
          {t('login.link.forgot')}
        </button>
      </form>
    ),
    newPassword: (
      <form onSubmit={run(async () => afterSignIn(await auth.completeNewPassword(password), true))} className="form">
        <PasswordField invalid={error !== null} label={t('login.newPassword')} hint={t('login.passwordHint')} value={password} onChange={setPassword} autoComplete="new-password" />
        <Submit busy={busy} busyLabel={t('login.busy')}>{t('login.submit.newPassword')}</Submit>
      </form>
    ),
    forgot: (
      <form
        onSubmit={run(async () => {
          await auth.requestPasswordReset(email)
          go('reset')
          setNotice('login.notice.codeSent')
        })}
        className="form"
      >
        <EmailField invalid={error !== null} label={t('login.email')} value={email} onChange={setEmail} />
        <Submit busy={busy} busyLabel={t('login.busy')}>{t('login.submit.forgot')}</Submit>
        <button type="button" className="link-button" onClick={() => go('signIn')}>
          {t('login.link.back')}
        </button>
      </form>
    ),
    reset: (
      <form
        onSubmit={run(async () => {
          await auth.confirmPasswordReset(email, code, password)
          go('signIn')
          setNotice('login.notice.changed')
        })}
        className="form"
      >
        <label className="field">
          <span>{t('login.code')}</span>
          <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" required />
        </label>
        <PasswordField invalid={error !== null} label={t('login.newPassword')} hint={t('login.passwordHint')} value={password} onChange={setPassword} autoComplete="new-password" />
        <Submit busy={busy} busyLabel={t('login.busy')}>{t('login.submit.reset')}</Submit>
        <button type="button" className="link-button" onClick={() => go('forgot')}>
          {t('login.link.resend')}
        </button>
      </form>
    ),
  }

  return (
    <div className="login">
      <header className="login__bar">
        <div className="login__brand">
          <Logo width={88} alt="Entropija" />
          <span className="login__subtitle">{t('brand.subtitle')}</span>
        </div>
        <LanguageSwitch className="lang-switch--dark" />
      </header>

      <main className="login__main">
        <div className="login__panel">
          <h1>
            {t('brand.motto.1')} {t('brand.motto.2')} <span className="marker">{t('brand.motto.3')}</span>
          </h1>
          <p className="login__lead">{t(intro[mode])}</p>
          {notice && (
            <p className="form__notice" role="status">
              {t(notice, { email: email.trim() })}
            </p>
          )}
          {error && (
            <p id="login-error" className="form__error" role="alert">
              {t(error)}
            </p>
          )}
          {forms[mode]}
        </div>
      </main>

      <p className="login__footer">{t('brand.tagline')}</p>
    </div>
  )
}

function EmailField({
  label,
  value,
  onChange,
  invalid,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  invalid: boolean
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? 'login-error' : undefined}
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
  hint,
  value,
  onChange,
  autoComplete,
  invalid,
}: {
  label: string
  invalid: boolean
  hint?: string
  value: string
  onChange: (v: string) => void
  autoComplete: string
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        aria-invalid={invalid || undefined}
        aria-describedby={[invalid ? 'login-error' : '', hint ? `${autoComplete}-hint` : ''].filter(Boolean).join(' ') || undefined}
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        minLength={hint ? 10 : undefined}
        required
      />
      {hint && (
        <small id={`${autoComplete}-hint`} className="field__hint">
          {hint}
        </small>
      )}
    </label>
  )
}

function Submit({ busy, busyLabel, children }: { busy: boolean; busyLabel: string; children: ReactNode }) {
  return (
    <button type="submit" className="btn btn--primary" disabled={busy}>
      {busy ? busyLabel : children}
    </button>
  )
}
