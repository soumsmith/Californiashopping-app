import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../lib/api'
import {
  deliveryStatusLabel,
  orderStatusLabel,
} from '../../lib/adminIvorianCopy'
import { formatFcfa } from '../../lib/formatMoney'
import type { AdminDashboard } from '../../types/api'

type CardTone = 'neutral' | 'good' | 'warn' | 'danger'

const toneClass: Record<CardTone, string> = {
  neutral: 'border-stone-200 bg-white',
  good: 'border-emerald-200 bg-emerald-50/60',
  warn: 'border-amber-300 bg-amber-50/70',
  danger: 'border-red-300 bg-red-50/70',
}

function StatCard({
  label,
  value,
  hint,
  tone = 'neutral',
  to,
}: {
  label: string
  value: string | number
  hint?: string
  tone?: CardTone
  to?: string
}) {
  const card = (
    <div className={`rounded-2xl border p-5 shadow-sm transition ${toneClass[tone]}`}>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  )
  return to ? (
    <Link to={to} className="block hover:opacity-95">
      {card}
    </Link>
  ) : (
    card
  )
}

export function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboard | null>(null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<AdminDashboard>('/admin/dashboard')
      .then((r) => setStats(r.data))
      .catch((e) => setErr(e?.message ?? 'Chargement impossible.'))
  }, [])

  if (err) {
    return <p className="text-sm text-red-600">{err}</p>
  }
  if (!stats) {
    return <p className="text-sm text-slate-500">Chargement en cours…</p>
  }

  const ordersByStatus = stats.ordersByStatus ?? {}
  const deliveriesByStatus = stats.deliveriesByStatus ?? {}

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-2xl font-semibold text-slate-900">Tableau de bord</h1>
        <p className="mt-1 text-sm text-slate-600">
          Vue d’ensemble Californiashopping — stock, commandes et livraisons en temps réel. Prix en
          francs CFA (XOF).
        </p>
      </div>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Activité commerciale
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Commandes enregistrées" value={stats.ordersTotal} to="/admin/commandes" />
          <StatCard
            label="Chiffre d’affaires encaissé"
            value={formatFcfa(stats.revenuePaid)}
            hint="Commandes payées, expédiées ou livrées"
            tone="good"
          />
          <StatCard
            label="Articles publiés"
            value={`${stats.activeProductsTotal} / ${stats.productsTotal}`}
            to="/admin/produits"
          />
          <StatCard label="Clients inscrits" value={stats.clientsTotal} />
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Approvisionnement
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Articles en rupture"
            value={stats.outOfStockCount}
            hint="Stock à zéro mais publiés"
            tone={stats.outOfStockCount > 0 ? 'danger' : 'good'}
            to="/admin/approvisionnement"
          />
          <StatCard
            label="Articles en stock faible"
            value={stats.lowStockCount}
            hint="Stock sous le seuil d’alerte"
            tone={stats.lowStockCount > 0 ? 'warn' : 'good'}
            to="/admin/approvisionnement"
          />
          <Link
            to="/admin/approvisionnement"
            className="flex items-center justify-center rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/40 p-5 text-sm font-semibold text-amber-900 hover:bg-amber-50"
          >
            + Saisir une réception fournisseur
          </Link>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800">État des commandes</h2>
          <p className="mt-1 text-xs text-slate-500">Du paiement jusqu’à la livraison chez le client.</p>
          <ul className="mt-4 space-y-2 text-sm">
            {Object.entries(ordersByStatus).map(([code, count]) => (
              <li key={code} className="flex items-center justify-between">
                <span className="text-slate-600">{orderStatusLabel(code)}</span>
                <Link
                  to={`/admin/commandes?status=${code}`}
                  className="rounded-full bg-stone-100 px-3 py-0.5 text-xs font-semibold text-slate-700 hover:bg-amber-100"
                >
                  {count}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800">État des livraisons</h2>
          <p className="mt-1 text-xs text-slate-500">
            Suivi du colis jusqu’au client — pensez à mettre à jour le code de suivi.
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {Object.entries(deliveriesByStatus).map(([code, count]) => (
              <li key={code} className="flex items-center justify-between">
                <span className="text-slate-600">{deliveryStatusLabel(code)}</span>
                <span className="rounded-full bg-stone-100 px-3 py-0.5 text-xs font-semibold text-slate-700">
                  {count}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
