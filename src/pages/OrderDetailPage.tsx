import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../lib/api'
import { formatFcfa } from '../lib/formatMoney'

type Line = { productId?: number | null; productName: string; quantity: number; unitPrice: string; lineTotal: string }
type ShipAddr = {
  line1?: string
  line2?: string | null
  city?: string
  postalCode?: string | null
  country?: string
  phone?: string | null
}
type Detail = {
  id: number
  orderNumber: string
  status: string
  grandTotal: string
  subtotal: string
  shippingCost: string
  discountTotal: string
  lines: Line[]
  deliveryStatus?: string | null
  trackingNumber?: string | null
  shippingAddress?: ShipAddr
}

export function OrderDetailPage() {
  const { id } = useParams()
  const [o, setO] = useState<Detail | null>(null)

  useEffect(() => {
    if (!id) return
    api.get<Detail>(`/client/orders/${id}`).then((r) => setO(r.data))
  }, [id])

  if (!o) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-sm text-slate-500">Chargement…</div>
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/compte/commandes" className="text-xs font-medium text-amber-700 hover:text-amber-800">
        ← Retour aux commandes
      </Link>
      <h1 className="mt-4 font-display text-2xl font-semibold text-slate-900">{o.orderNumber}</h1>
      <p className="mt-1 text-sm text-slate-600">
        Statut : {o.status}
        {o.deliveryStatus && ` — livraison : ${o.deliveryStatus}`}
      </p>
      {o.trackingNumber && <p className="text-sm text-slate-600">Suivi : {o.trackingNumber}</p>}
      {o.shippingAddress && (
        <div className="mt-6 rounded-xl border border-stone-200 bg-stone-50/80 px-4 py-3 text-sm text-slate-700">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Livraison</p>
          <p className="mt-1">{o.shippingAddress.line1}</p>
          {o.shippingAddress.line2 && <p>{o.shippingAddress.line2}</p>}
          <p>
            {o.shippingAddress.city}
            {o.shippingAddress.postalCode ? ` — ${o.shippingAddress.postalCode}` : ''}{' '}
            {o.shippingAddress.country ? `(${o.shippingAddress.country})` : ''}
          </p>
          {o.shippingAddress.phone && (
            <p className="mt-1 font-medium text-slate-900">Tél. : {o.shippingAddress.phone}</p>
          )}
        </div>
      )}
      <ul className="mt-8 space-y-2 border-t border-stone-200 pt-6">
        {o.lines.map((l, i) => (
          <li key={i} className="flex justify-between text-sm">
            <span>
              {l.productName} × {l.quantity}
            </span>
            <span>{formatFcfa(l.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm font-semibold">Total : {formatFcfa(o.grandTotal)}</p>
    </div>
  )
}
