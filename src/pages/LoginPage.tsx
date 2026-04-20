import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import type { TokenResponse } from '../types/api'

export function LoginPage() {
  const { setSession } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErr(null)
    try {
      const r = await api.post<TokenResponse>('/auth/login', { email, password })
      setSession(r.data, email)
      nav(r.data.roles.includes('ADMIN') ? '/admin' : '/compte')
    } catch {
      setErr('E-mail ou mot de passe incorrect.')
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <h1 className="font-display text-3xl font-semibold text-slate-900">Connexion</h1>
      <p className="mt-2 text-sm text-slate-600">
        Pas encore de compte ?{' '}
        <Link to="/inscription" className="font-medium text-amber-700 hover:text-amber-800">
          Créer un compte
        </Link>
      </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-xs font-medium text-slate-600">
          E-mail
          <input
            type="email"
            required
            className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="block text-xs font-medium text-slate-600">
          Mot de passe
          <input
            type="password"
            required
            className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <Link to="/mot-de-passe-oublie" className="block text-xs text-amber-700 hover:text-amber-800">
          Mot de passe oublié ?
        </Link>
        {err && <p className="text-xs text-rose-600">{err}</p>}
        <button
          type="submit"
          className="w-full rounded-full bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Se connecter
        </button>
      </form>
      <p className="mt-6 text-xs text-slate-500">
        Démo : <span className="font-mono">client@ecommerce.demo</span> / <span className="font-mono">Client123!</span>{' '}
        — <span className="font-mono">admin@ecommerce.demo</span> / <span className="font-mono">Admin123!</span>
      </p>
    </div>
  )
}
