import { createContext, useContext, useState, type ReactNode } from 'react'
import { findMemberByEmail } from '../api/mockApi'
import type { Member } from '../api/types'

// Demo auth. Will be replaced by Cognito (Amplify Auth); the rest of the app only
// relies on `user`, `signIn` and `signOut`.

interface AuthState {
  user: Member | null
  signIn: (email: string) => Promise<boolean>
  signOut: () => void
}

const AuthContext = createContext<AuthState | null>(null)
const STORAGE_KEY = 'entropy.demoUser'

function readStoredUser(): Member | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Member) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Member | null>(readStoredUser)

  const signIn = async (email: string) => {
    const member = await findMemberByEmail(email)
    if (!member) return false
    setUser(member)
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(member))
    } catch {
      // storage unavailable: stay signed in for this page load only
    }
    return true
  }

  const signOut = () => {
    setUser(null)
    try {
      sessionStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  }

  return <AuthContext.Provider value={{ user, signIn, signOut }}>{children}</AuthContext.Provider>
}

// oxlint-disable-next-line react/only-export-components -- hook lives next to its provider
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
