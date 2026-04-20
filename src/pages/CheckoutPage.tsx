import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { formatFcfa } from '../lib/formatMoney'
import type { Cart, DeliveryModeDto, ShippingZoneDto } from '../types/api'

type Totals = {
  subtotal: string
  shippingCost: string
  discountTotal: string
  taxTotal: string
  grandTotal: string
  deliveryModeCode: string
  shippingZoneCode: string
  promoCodeApplied?: string | null
}

/** Pays fréquents depuis la CI — code ISO pour l’API. */
const PAYS_OPTIONS: { code: string; label: string }[] = [
  { code: 'CI', label: 'Côte d’Ivoire' },
  { code: 'SN', label: 'Sénégal' },
  { code: 'BF', label: 'Burkina Faso' },
  { code: 'ML', label: 'Mali' },
  { code: 'GH', label: 'Ghana' },
  { code: 'GN', label: 'Guinée' },
  { code: 'TG', label: 'Togo' },
  { code: 'BJ', label: 'Bénin' },
  { code: 'FR', label: 'France' },
]

export function CheckoutPage() {
  const nav = useNavigate()
  const [cart, setCart] = useState<Cart | null>(null)
  const [modes, setModes] = useState<DeliveryModeDto[]>([])
  const [zones, setZones] = useState<ShippingZoneDto[]>([])
  const [deliveryMode, setDeliveryMode] = useState('STANDARD')
  const [zone, setZone] = useState('CI_ABJ')
  const [promo, setPromo] = useState('')
  const [payment, setPayment] = useState('ORANGE_MONEY')
  const [totals, setTotals] = useState<Totals | null>(null)
  const [addr, setAddr] = useState({
    line1: '',
    line2: '',
    city: '',
    postalCode: '',
    country: 'CI',
    label: 'Domicile',
    phone: '',
  })
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    api.get<Cart>('/client/cart').then((r) => setCart(r.data))
    api.get<DeliveryModeDto[]>('/catalog/delivery-modes').then((r) => setModes(r.data))
    api
      .get<ShippingZoneDto[]>('/catalog/shipping-zones')
      .then((r) => {
        setZones(r.data)
        const ci = r.data.find((z) => z.code.startsWith('CI_'))
        if (ci) setZone(ci.code)
      })
      .catch(() => {})
  }, [])

  function shippingPayload() {
    return {
      label: addr.label || null,
      line1: addr.line1.trim(),
      line2: addr.line2.trim() || null,
      city: addr.city.trim(),
      postalCode: addr.postalCode.trim() || null,
      country: addr.country,
      phone: addr.phone.trim(),
    }
  }

  function validateLocal(): string | null {
    if (!addr.line1.trim()) return 'Indiquez votre adresse ou un repère (quartier, voie, point de repère).'
    if (!addr.city.trim()) return 'Indiquez la commune ou la ville.'
    if (!addr.phone.trim()) return 'Le téléphone est obligatoire pour que le livreur vous joigne (ex. +225 07 …).'
    const digits = addr.phone.replace(/\D/g, '')
    if (digits.length < 8) return 'Numéro de téléphone trop court.'
    return null
  }

  async function preview() {
    setErr(null)
    const v = validateLocal()
    if (v) {
      setErr(v)
      return
    }
    try {
      const r = await api.post<Totals>('/client/checkout/preview', {
        deliveryModeCode: deliveryMode,
        shippingZoneCode: zone,
        shippingAddress: shippingPayload(),
        promoCode: promo || null,
        paymentMethod: payment,
      })
      setTotals(r.data)
    } catch {
      setErr('Impossible de calculer le total. Vérifiez le panier, la zone et le code promo.')
    }
  }

  async function submit() {
    setErr(null)
    const v = validateLocal()
    if (v) {
      setErr(v)
      return
    }
    try {
      await api.post('/client/checkout/orders', {
        deliveryModeCode: deliveryMode,
        shippingZoneCode: zone,
        shippingAddress: shippingPayload(),
        promoCode: promo || null,
        paymentMethod: payment,
      })
      nav('/compte/commandes')
    } catch {
      setErr('La commande n’a pas pu être créée.')
    }
  }

  if (!cart) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-slate-500">Chargement…</div>
  }
  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-slate-600">
        Panier vide. Retournez au catalogue pour commander.
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold text-slate-900">Finaliser la commande</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
        Adresse type <strong>Abidjan et intérieur</strong> : précisez le <strong>quartier</strong>, un{' '}
        <strong>repère</strong> (pharmacie, école, station…) et un <strong>téléphone joignable</strong> (souvent
        WhatsApp). Le code postal est rarement utilisé en Côte d’Ivoire — vous pouvez le laisser vide.
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div className="space-y-5">
          <h2 className="text-sm font-semibold text-slate-900">Adresse de livraison</h2>

          <label className="block text-xs font-medium text-slate-700">
            Quartier, voie et repère <span className="text-rose-600">*</span>
            <textarea
              rows={3}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
              placeholder="Ex. Yopougon Sicogi, près de la pharmacie du Marché, villa bleue portail gris"
              value={addr.line1}
              onChange={(e) => setAddr({ ...addr, line1: e.target.value })}
            />
          </label>

          <label className="block text-xs font-medium text-slate-700">
            Commune ou ville <span className="text-rose-600">*</span>
            <input
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
              placeholder="Ex. Yopougon, Cocody, Bouaké, San-Pédro…"
              value={addr.city}
              onChange={(e) => setAddr({ ...addr, city: e.target.value })}
            />
          </label>

          <label className="block text-xs font-medium text-slate-700">
            Complément (optionnel)
            <input
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
              placeholder="Immeuble, étage, nom sur l’interphone…"
              value={addr.line2}
              onChange={(e) => setAddr({ ...addr, line2: e.target.value })}
            />
          </label>

          <label className="block text-xs font-medium text-slate-700">
            Boîte postale ou code (optionnel)
            <input
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
              placeholder="Laisser vide si vous n’en avez pas"
              value={addr.postalCode}
              onChange={(e) => setAddr({ ...addr, postalCode: e.target.value })}
            />
          </label>

          <label className="block text-xs font-medium text-slate-700">
            Pays <span className="text-rose-600">*</span>
            <select
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
              value={addr.country}
              onChange={(e) => setAddr({ ...addr, country: e.target.value })}
            >
              {PAYS_OPTIONS.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-medium text-slate-700">
            Téléphone / WhatsApp pour la livraison <span className="text-rose-600">*</span>
            <input
              type="tel"
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
              placeholder="Ex. +225 07 08 09 10 11"
              value={addr.phone}
              onChange={(e) => setAddr({ ...addr, phone: e.target.value })}
              autoComplete="tel"
            />
          </label>

          <h2 className="pt-2 text-sm font-semibold text-slate-900">Livraison</h2>
          <select
            className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
            value={deliveryMode}
            onChange={(e) => setDeliveryMode(e.target.value)}
          >
            {modes.map((m) => (
              <option key={m.code} value={m.code}>
                {m.label} — {formatFcfa(m.basePrice)}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-500">Choisissez la zone la plus proche de votre lieu de livraison.</p>
          <select
            className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
            value={zone}
            onChange={(e) => setZone(e.target.value)}
          >
            {zones.map((z) => (
              <option key={z.code} value={z.code}>
                {z.label} (+{formatFcfa(z.surcharge)})
              </option>
            ))}
          </select>

          <h2 className="pt-2 text-sm font-semibold text-slate-900">Paiement</h2>
          <p className="text-xs text-slate-500">
            Mobile money très utilisé en Côte d’Ivoire — branchement Wave, Orange, MTN, Moov côté backend.
          </p>
          <select
            className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
            value={payment}
            onChange={(e) => setPayment(e.target.value)}
          >
            <option value="ORANGE_MONEY">Orange Money</option>
            <option value="MTN_MONEY">MTN Money</option>
            <option value="MOOV_MONEY">Moov Money</option>
            <option value="WAVE">Wave</option>
            <option value="MOBILE_MONEY">Mobile Money (autre)</option>
            <option value="CASH_ON_DELIVERY">Paiement à la livraison</option>
            <option value="CARD">Carte bancaire</option>
          </select>

          <label className="block text-xs font-medium text-slate-700">
            Code promo
            <input
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
              value={promo}
              onChange={(e) => setPromo(e.target.value)}
            />
          </label>
          <button
            type="button"
            onClick={preview}
            className="rounded-full border border-stone-300 px-5 py-2 text-sm font-medium text-slate-800 hover:border-amber-400"
          >
            Mettre à jour le récapitulatif
          </button>
        </div>

        <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Résumé</h2>
          <p className="mt-2 text-xs text-slate-500">{cart.itemCount} article(s)</p>
          {totals && (
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt>Sous-total</dt>
                <dd>{formatFcfa(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Livraison</dt>
                <dd>{formatFcfa(totals.shippingCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Remise</dt>
                <dd>-{formatFcfa(totals.discountTotal)}</dd>
              </div>
              <div className="flex justify-between border-t border-stone-100 pt-2 font-semibold">
                <dt>Total</dt>
                <dd>{formatFcfa(totals.grandTotal)}</dd>
              </div>
            </dl>
          )}
          <p className="mt-3 text-[11px] text-slate-500">
            Montants en francs CFA (BCEAO, XOF). Les intégrations PSP peuvent afficher le même montant ou un équivalent selon le canal.
          </p>
          <button
            type="button"
            onClick={submit}
            className="mt-6 w-full rounded-full bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Confirmer la commande
          </button>
          {err && <p className="mt-3 text-xs text-rose-600">{err}</p>}
        </aside>
      </div>
    </div>
  )
}
