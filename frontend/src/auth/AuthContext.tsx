import { useQueryClient } from '@tanstack/react-query'
import {
  confirmResetPassword,
  confirmSignIn,
  fetchAuthSession,
  fetchUserAttributes,
  resetPassword,
  signIn as amplifySignIn,
  signOut as amplifySignOut,
} from 'aws-amplify/auth'
import { Hub } from 'aws-amplify/utils'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Role } from '../api/types'

/** The signed-in person, as known from Cognito. Profile data beyond this comes from the API. */
export interface SessionUser {
  /** Cognito `sub` */
  id: string
  email: string
  firstName: string
  lastName: string
  role: Role
}

/** What the login form has to do next. */
export type SignInStep = 'done' | 'newPassword' | 'resetPassword'

interface AuthState {
  status: 'loading' | 'signedIn' | 'signedOut'
  user: SessionUser | null
  signIn: (email: string, password: string) => Promise<SignInStep>
  completeNewPassword: (newPassword: string) => Promise<SignInStep>
  requestPasswordReset: (email: string) => Promise<void>
  confirmPasswordReset: (email: string, code: string, newPassword: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

function roleFromGroups(groups: string[]): Role {
  if (groups.includes('admin')) return 'admin'
  if (groups.includes('guide')) return 'guide'
  return 'member'
}

async function loadUser(): Promise<SessionUser | null> {
  const session = await fetchAuthSession()
  const idToken = session.tokens?.idToken
  if (!idToken) return null
  const attrs = await fetchUserAttributes()
  const email = attrs.email ?? String(idToken.payload.email ?? '')
  return {
    id: String(idToken.payload.sub),
    email,
    firstName: attrs.given_name || email.split('@')[0],
    lastName: attrs.family_name ?? '',
    role: roleFromGroups((idToken.payload['cognito:groups'] as string[] | undefined) ?? []),
  }
}

function toStep(signInStep: string): SignInStep {
  switch (signInStep) {
    case 'DONE':
      return 'done'
    case 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED':
      return 'newPassword'
    case 'RESET_PASSWORD':
      return 'resetPassword'
    default:
      // MFA and similar steps are not enabled on the user pool.
      throw new Error(`Unsupported sign-in step: ${signInStep}`)
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<AuthState['status']>('loading')
  const [user, setUser] = useState<SessionUser | null>(null)

  const apply = useCallback((u: SessionUser | null) => {
    setUser(u)
    setStatus(u ? 'signedIn' : 'signedOut')
  }, [])

  const refresh = useCallback(() => loadUser().catch(() => null).then(apply), [apply])

  useEffect(() => {
    // Restore an existing session (tokens are kept by Amplify in localStorage).
    loadUser()
      .catch(() => null)
      .then(apply)
    return Hub.listen('auth', ({ payload }) => {
      if (payload.event === 'signedOut' || payload.event === 'tokenRefresh_failure') {
        queryClient.clear()
        setUser(null)
        setStatus('signedOut')
      }
    })
  }, [apply, queryClient])

  const finish = async (step: SignInStep) => {
    if (step === 'done') await refresh()
    return step
  }

  const value: AuthState = {
    status,
    user,
    signIn: async (email, password) => {
      const { nextStep } = await amplifySignIn({ username: email.trim(), password })
      return finish(toStep(nextStep.signInStep))
    },
    completeNewPassword: async (newPassword) => {
      const { nextStep } = await confirmSignIn({ challengeResponse: newPassword })
      return finish(toStep(nextStep.signInStep))
    },
    requestPasswordReset: async (email) => {
      await resetPassword({ username: email.trim() })
    },
    confirmPasswordReset: async (email, code, newPassword) => {
      await confirmResetPassword({ username: email.trim(), confirmationCode: code.trim(), newPassword })
    },
    signOut: async () => {
      await amplifySignOut()
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// oxlint-disable-next-line react/only-export-components -- hook lives next to its provider
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
