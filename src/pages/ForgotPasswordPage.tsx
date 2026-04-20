import { useState } from 'react'
import api from '../lib/api'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [msg, setMsg] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setMsg(null)
    await api.post('/auth/forgot-password', { email })
    setMsg('Si un compte existe, un e-mail vous a été envoyé (démo : aucun envoi réel).')
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Mot de passe oublié</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <input
          type="email"
          required
          placeholder="Votre e-mail"
          className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" className="w-full rounded-full bg-slate-900 py-3 text-sm font-semibold text-white">
          Envoyer le lien
        </button>
      </form>
      {msg && <p className="mt-4 text-xs text-slate-600">{msg}</p>}
    </div>
  )
}
