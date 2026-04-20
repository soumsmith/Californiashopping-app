import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'
import { formatFcfa } from '../lib/formatMoney'
import type { PageResponse } from '../types/api'

type OrderRow = {
  id: number
  orderNumber: string
  status: string
  grandTotal: string
  createdAt: string
  deliveryStatus?: string | null
}

export function OrdersPage() {
  const [data, setData] = useState<PageResponse<OrderRow> | null>(null)

  useEffect(() => {
    api.get<PageResponse<OrderRow>>('/client/orders').then((r) => setData(r.data))
  }, [])

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold text-slate-900">Mes commandes</h1>
      {!data && <p className="mt-6 text-sm text-slate-500">Chargement…</p>}
      {data && (
        <ul className="mt-8 space-y-3">
          {data.content.length === 0 && <li className="text-sm text-slate-600">Aucune commande pour le moment.</li>}
          {data.content.map((o) => (
            <li key={o.id} className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white px-4 py-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">{o.orderNumber}</p>
                <p className="text-xs text-slate-500">
                  {new Date(o.createdAt).toLocaleString('fr-FR')} — {o.status}
                  {o.deliveryStatus && ` — livraison : ${o.deliveryStatus}`}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">{formatFcfa(o.grandTotal)}</p>
                <Link to={`/compte/commandes/${o.id}`} className="text-xs text-amber-700 hover:text-amber-800">
                  Détails
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
