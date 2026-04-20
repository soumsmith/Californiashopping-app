import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { TokenResponse } from '../types/api'

type AuthState = {
  token: string | null
  roles: string[]
  email: string | null
  setSession: (t: TokenResponse | null, email?: string | null) => void
  logout: () => void
  isAdmin: boolean
  isClient: boolean
}

const AuthContext = createContext<AuthState | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('access_token'))
  const [roles, setRoles] = useState<string[]>(() => {
    const r = localStorage.getItem('roles')
    return r ? JSON.parse(r) : []
  })
  const [email, setEmail] = useState<string | null>(() => localStorage.getItem('email'))

  useEffect(() => {
    if (token) localStorage.setItem('access_token', token)
    else localStorage.removeItem('access_token')
  }, [token])

  useEffect(() => {
    localStorage.setItem('roles', JSON.stringify(roles))
  }, [roles])

  useEffect(() => {
    if (email) localStorage.setItem('email', email)
    else localStorage.removeItem('email')
  }, [email])

  const setSession = useCallback((t: TokenResponse | null, em?: string | null) => {
    if (!t) {
      setToken(null)
      setRoles([])
      setEmail(null)
      return
    }
    setToken(t.accessToken)
    setRoles([...t.roles])
    if (em !== undefined) setEmail(em)
  }, [])

  const logout = useCallback(() => {
    setSession(null)
    localStorage.removeItem('access_token')
    localStorage.removeItem('roles')
    localStorage.removeItem('email')
  }, [setSession])

  const value = useMemo(
    () => ({
      token,
      roles,
      email,
      setSession,
      logout,
      isAdmin: roles.includes('ADMIN'),
      isClient: roles.includes('CLIENT'),
    }),
    [token, roles, email, setSession, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
