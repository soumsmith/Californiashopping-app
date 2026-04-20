import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'

type Me = { email: string; firstName: string; lastName: string; phone?: string | null }

export function AccountPage() {
  const [me, setMe] = useState<Me | null>(null)

  useEffect(() => {
    api.get<Me>('/client/me').then((r) => setMe(r.data))
  }, [])

  if (!me) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-sm text-slate-500">Chargement…</div>
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold text-slate-900">Mon compte</h1>
      <p className="mt-2 text-sm text-slate-600">
        {me.firstName} {me.lastName} — {me.email}
      </p>
      {me.phone && <p className="text-sm text-slate-600">{me.phone}</p>}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          to="/compte/commandes"
          className="rounded-2xl border border-stone-200 bg-white p-6 text-sm font-medium text-slate-900 shadow-sm hover:border-amber-300"
        >
          Mes commandes →
        </Link>
        <Link
          to="/favoris"
          className="rounded-2xl border border-stone-200 bg-white p-6 text-sm font-medium text-slate-900 shadow-sm hover:border-amber-300"
        >
          Liste de souhaits →
        </Link>
        <Link
          to="/panier"
          className="rounded-2xl border border-stone-200 bg-white p-6 text-sm font-medium text-slate-900 shadow-sm hover:border-amber-300"
        >
          Mon panier →
        </Link>
      </div>
    </div>
  )
}
