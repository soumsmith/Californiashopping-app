import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import type { TokenResponse } from '../types/api'

export function RegisterPage() {
  const { setSession } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [err, setErr] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErr(null)
    try {
      const r = await api.post<TokenResponse>('/auth/register', {
        email,
        password,
        firstName,
        lastName,
        phone: phone || null,
      })
      setSession(r.data, email)
      nav('/compte')
    } catch {
      setErr('Impossible de créer le compte (e-mail déjà utilisé ou mot de passe trop court).')
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <h1 className="font-display text-3xl font-semibold text-slate-900">Créer un compte</h1>
      <p className="mt-2 text-sm text-slate-600">
        Déjà inscrit ?{' '}
        <Link to="/connexion" className="font-medium text-amber-700 hover:text-amber-800">
          Connexion
        </Link>
      </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-xs font-medium text-slate-600">
            Prénom
            <input
              required
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </label>
          <label className="block text-xs font-medium text-slate-600">
            Nom
            <input
              required
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </label>
        </div>
        <label className="block text-xs font-medium text-slate-600">
          Téléphone (optionnel)
          <input
            className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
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
          Mot de passe (min. 8 caractères)
          <input
            type="password"
            required
            minLength={8}
            className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {err && <p className="text-xs text-rose-600">{err}</p>}
        <button
          type="submit"
          className="w-full rounded-full bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
        >
          S’inscrire
        </button>
      </form>
    </div>
  )
}
