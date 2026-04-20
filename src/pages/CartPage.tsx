import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'
import { formatFcfa } from '../lib/formatMoney'
import { CatalogImage } from '../components/media/CatalogImage'
import type { Cart } from '../types/api'

export function CartPage() {
  const [cart, setCart] = useState<Cart | null>(null)

  async function refresh() {
    const r = await api.get<Cart>('/client/cart')
    setCart(r.data)
  }

  useEffect(() => {
    refresh().catch(() => setCart(null))
  }, [])

  if (!cart) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-slate-500">Chargement…</div>
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold text-slate-900">Panier</h1>
      {cart.items.length === 0 ? (
        <p className="mt-6 text-sm text-slate-600">
          Votre panier est vide.{' '}
          <Link to="/catalogue" className="font-medium text-amber-700 hover:text-amber-800">
            Parcourir le catalogue
          </Link>
        </p>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr,280px]">
          <ul className="space-y-4">
            {cart.items.map((li) => (
              <li
                key={li.id}
                className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
              >
                <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                  {li.imageUrl ? (
                    <CatalogImage src={li.imageUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <CatalogImage src={null} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="flex flex-1 flex-col">
                  <Link to={`/produit/${li.productSlug}`} className="font-medium text-slate-900 hover:text-amber-800">
                    {li.productName}
                  </Link>
                  <p className="text-xs text-slate-500">Prix unitaire : {formatFcfa(li.unitPrice)}</p>
                  <div className="mt-auto flex items-center gap-3">
                    <input
                      type="number"
                      min={0}
                      className="w-20 rounded-lg border border-stone-200 px-2 py-1 text-sm"
                      defaultValue={li.quantity}
                      onBlur={async (e) => {
                        const v = Number(e.target.value)
                        await api.patch(`/client/cart/items/${li.id}`, { quantity: v })
                        refresh()
                      }}
                    />
                    <button
                      type="button"
                      className="text-xs font-medium text-rose-600 hover:text-rose-700"
                      onClick={async () => {
                        await api.delete(`/client/cart/items/${li.id}`)
                        refresh()
                      }}
                    >
                      Retirer
                    </button>
                  </div>
                </div>
                <div className="text-right text-sm font-semibold text-slate-900">{formatFcfa(li.lineTotal)}</div>
              </li>
            ))}
          </ul>
          <aside className="h-fit rounded-2xl border border-stone-200 bg-stone-50 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{formatFcfa(cart.subtotal)}</p>
            <p className="mt-1 text-xs text-slate-500">Frais de port calculés au paiement</p>
            <Link
              to="/commande"
              className="mt-6 block rounded-full bg-slate-900 py-3 text-center text-sm font-semibold text-white hover:bg-slate-800"
            >
              Passer commande
            </Link>
          </aside>
        </div>
      )}
    </div>
  )
}
