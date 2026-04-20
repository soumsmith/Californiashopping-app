import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { formatFcfa } from '../lib/formatMoney'
import { CatalogImage } from '../components/media/CatalogImage'
import type { ProductDetail } from '../types/api'

export function ProductPage() {
  const { slugOrId } = useParams()
  const { token, isClient } = useAuth()
  const [p, setP] = useState<ProductDetail | null>(null)
  const [img, setImg] = useState<string | null>(null)
  const [qty, setQty] = useState(1)
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!slugOrId) return
    api
      .get<ProductDetail>(`/catalog/products/${slugOrId}`)
      .then((r) => {
        setP(r.data)
        const primary = r.data.images.find((i) => i.primary) ?? r.data.images[0]
        setImg(primary?.url ?? null)
      })
      .catch(() => setP(null))
  }, [slugOrId])

  async function addToCart() {
    setMsg(null)
    if (!p || !token || !isClient) {
      setMsg('Connectez-vous pour ajouter au panier.')
      return
    }
    try {
      await api.post('/client/cart/items', { productId: p.id, quantity: qty })
      setMsg('Ajouté au panier.')
    } catch {
      setMsg('Impossible d’ajouter au panier.')
    }
  }

  async function addWishlist() {
    setMsg(null)
    if (!p || !token || !isClient) {
      setMsg('Connectez-vous pour utiliser les favoris.')
      return
    }
    try {
      await api.post(`/client/wishlist/${p.id}`)
      setMsg('Ajouté aux favoris.')
    } catch {
      setMsg('Action impossible.')
    }
  }

  if (!p) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-slate-500">
        Chargement ou produit introuvable.
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-3xl border border-stone-200 bg-stone-100">
            {img ? (
              <CatalogImage src={img} alt="" className="h-full w-full object-cover" loading="eager" />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">Aperçu</div>
            )}
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto">
            {p.images.map((i) => (
              <button
                key={i.id}
                type="button"
                onClick={() => setImg(i.url)}
                className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border ${
                  img === i.url ? 'border-amber-500' : 'border-stone-200'
                }`}
              >
                <CatalogImage src={i.url} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">{p.brandName}</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-slate-900">{p.name}</h1>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-2xl font-semibold text-slate-900">{formatFcfa(p.price)}</span>
            {p.compareAtPrice && Number(p.compareAtPrice) > Number(p.price) && (
              <span className="text-sm text-slate-400 line-through">{formatFcfa(p.compareAtPrice)}</span>
            )}
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Stock : <span className="font-medium">{p.stockQuantity}</span> disponible{p.stockQuantity > 1 ? 's' : ''}
          </p>
          {p.reviewCount > 0 && (
            <p className="mt-1 text-sm text-slate-600">
              Note moyenne : <span className="font-semibold">★ {p.averageRating.toFixed(1)}</span> ({p.reviewCount}{' '}
              avis)
            </p>
          )}
          <p className="mt-6 text-sm leading-relaxed text-slate-700">{p.description}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <input
              type="number"
              min={1}
              max={p.stockQuantity}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
              className="w-20 rounded-xl border border-stone-200 px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={addToCart}
              disabled={p.stockQuantity <= 0}
              className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
            >
              Ajouter au panier
            </button>
            <button
              type="button"
              onClick={addWishlist}
              className="rounded-full border border-stone-300 px-6 py-3 text-sm font-medium text-slate-800 hover:border-amber-400"
            >
              Favoris
            </button>
            <Link to="/catalogue" className="text-sm font-medium text-amber-700 hover:text-amber-800">
              ← Retour catalogue
            </Link>
          </div>
          {msg && <p className="mt-4 text-sm text-amber-800">{msg}</p>}

          <section className="mt-12 border-t border-stone-200 pt-8">
            <h2 className="font-display text-xl font-semibold text-slate-900">Avis clients</h2>
            <ul className="mt-4 space-y-4">
              {p.reviews.length === 0 && <li className="text-sm text-slate-500">Pas encore d’avis publié.</li>}
              {p.reviews.map((r) => (
                <li key={r.id} className="rounded-xl border border-stone-200 bg-white p-4">
                  <p className="text-sm font-semibold text-slate-900">
                    ★ {r.rating} — {r.authorName}
                  </p>
                  {r.title && <p className="mt-1 text-sm font-medium text-slate-800">{r.title}</p>}
                  {r.comment && <p className="mt-1 text-sm text-slate-600">{r.comment}</p>}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
