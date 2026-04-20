import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../../lib/api'
import { apiErrorMessage } from '../../lib/apiError'
import {
  deliveryModeLabel,
  deliveryStatusLabel,
  orderStatusLabel,
  paymentMethodLabel,
  paymentStatusLabel,
} from '../../lib/adminIvorianCopy'
import { formatFcfa } from '../../lib/formatMoney'
import { DELIVERY_STATUSES, ORDER_STATUSES, type AdminOrderDetail } from '../../types/api'

export function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [o, setO] = useState<AdminOrderDetail | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [orderStatus, setOrderStatus] = useState('')
  const [carrier, setCarrier] = useState('')
  const [trackingNumber, setTrackingNumber] = useState('')
  const [deliveryStatus, setDeliveryStatus] = useState('')
  const [msg, setMsg] = useState<string | null>(null)

  const load = () => {
    if (!id) return
    setErr(null)
    api
      .get<AdminOrderDetail>(`/admin/orders/${id}`)
      .then((r) => {
        const d = r.data
        setO(d)
        setOrderStatus(d.status)
        setCarrier(d.carrier ?? '')
        setTrackingNumber(d.trackingNumber ?? '')
        setDeliveryStatus(d.deliveryStatus ?? '')
      })
      .catch((e) => setErr(apiErrorMessage(e)))
  }

  useEffect(() => {
    load()
  }, [id])

  const applyOrderStatus = async () => {
    if (!id || !orderStatus) return
    setMsg(null)
    try {
      const { data } = await api.patch<AdminOrderDetail>(`/admin/orders/${id}/status`, {
        status: orderStatus,
      })
      setO(data)
      setMsg('Étape de la commande mise à jour.')
    } catch (e) {
      setErr(apiErrorMessage(e))
    }
  }

  const applyDelivery = async () => {
    if (!id) return
    setMsg(null)
    const body: { carrier?: string; trackingNumber?: string; status?: string } = {}
    if (carrier.trim()) body.carrier = carrier.trim()
    if (trackingNumber.trim()) body.trackingNumber = trackingNumber.trim()
    if (deliveryStatus) body.status = deliveryStatus
    if (Object.keys(body).length === 0) {
      setErr('Indiquez au moins une info : livreur, numéro de suivi ou étape du colis.')
      return
    }
    try {
      const { data } = await api.patch<AdminOrderDetail>(`/admin/orders/${id}/delivery`, body)
      setO(data)
      setErr(null)
      setMsg('Infos livraison enregistrées.')
    } catch (e) {
      setErr(apiErrorMessage(e))
    }
  }

  if (!o && !err) {
    return <p className="text-sm text-slate-500">Chargement en cours…</p>
  }
  if (err && !o) {
    return (
      <div>
        <Link to="/admin/commandes" className="text-xs font-medium text-amber-700 hover:text-amber-800">
          ← Retour au suivi des commandes
        </Link>
        <p className="mt-4 text-sm text-red-600">{err}</p>
      </div>
    )
  }
  if (!o) return null

  return (
    <div>
      <Link to="/admin/commandes" className="text-xs font-medium text-amber-700 hover:text-amber-800">
        ← Retour au suivi des commandes
      </Link>
      <h1 className="mt-4 font-display text-2xl font-semibold text-slate-900">{o.orderNumber}</h1>
      <p className="mt-1 text-sm text-slate-600">
        Passée le {new Date(o.createdAt).toLocaleString('fr-CI')}
        {o.updatedAt && ` — dernière mise à jour ${new Date(o.updatedAt).toLocaleString('fr-CI')}`}
      </p>

      {err && <p className="mt-4 text-sm text-red-600">{err}</p>}
      {msg && <p className="mt-2 text-sm text-emerald-700">{msg}</p>}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800">Étape de la commande</h2>
          <p className="mt-1 text-xs text-slate-500">
            Du paiement jusqu’à la livraison chez le client (Abidjan, intérieur du pays…).
          </p>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="text-sm">
              <span className="font-medium text-slate-700">Où en est-on ?</span>
              <select
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value)}
                className="mt-1 block w-full min-w-[200px] rounded-lg border border-stone-200 px-3 py-2"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {orderStatusLabel(s)}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={applyOrderStatus}
              className="rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
            >
              Valider
            </button>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Paiement : {paymentStatusLabel(o.paymentStatus)} · Mode d’envoi :{' '}
            {deliveryModeLabel(o.deliveryModeCode)} · Mobile money / carte :{' '}
            {paymentMethodLabel(o.paymentMethod)}
          </p>
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800">Livraison et colis</h2>
          <p className="mt-1 text-xs text-slate-500">
            Renseignez le livreur (Yango, Glovo, coursiers locaux…), le code suivi et l’avancement du colis.
          </p>
          <div className="mt-4 space-y-3">
            <label className="block text-sm">
              <span className="font-medium text-slate-700">Livreur / service</span>
              <input
                value={carrier}
                onChange={(e) => setCarrier(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                placeholder="Ex. Yango, Glovo, DHL…"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-slate-700">Code suivi colis</span>
              <input
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-slate-700">Étape du colis</span>
              <select
                value={deliveryStatus}
                onChange={(e) => setDeliveryStatus(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
              >
                <option value="">— laisser tel quel —</option>
                {DELIVERY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {deliveryStatusLabel(s)}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={applyDelivery}
              className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900"
            >
              Enregistrer la livraison
            </button>
          </div>
        </section>
      </div>

      {o.shippingAddress && (
        <div className="mt-8 rounded-xl border border-stone-200 bg-stone-50/80 p-5 text-sm text-slate-700">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Coordonnées chez le client (quartier, commune…)
          </p>
          <p className="mt-2">{o.shippingAddress.line1}</p>
          {o.shippingAddress.line2 && <p>{o.shippingAddress.line2}</p>}
          <p>
            {o.shippingAddress.city}
            {o.shippingAddress.postalCode ? ` — ${o.shippingAddress.postalCode}` : ''}{' '}
            {o.shippingAddress.country ? `(${o.shippingAddress.country})` : ''}
          </p>
          {o.shippingAddress.phone && (
            <p className="mt-1 font-medium">Contact livreur : {o.shippingAddress.phone}</p>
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
      <div className="mt-4 space-y-1 text-sm text-slate-600">
        <p>Montant articles : {formatFcfa(o.subtotal)}</p>
        <p>Frais d’envoi : {formatFcfa(o.shippingCost)}</p>
        <p>Réductions : {formatFcfa(o.discountTotal)}</p>
        <p>Taxes / TVA : {formatFcfa(o.taxTotal)}</p>
        <p className="font-semibold text-slate-900">Total à payer : {formatFcfa(o.grandTotal)}</p>
        {o.promoCode && <p>Code promo appliqué : {o.promoCode}</p>}
      </div>
    </div>
  )
}
