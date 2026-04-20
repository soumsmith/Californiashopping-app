import axios from 'axios'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../lib/api'
import { ProductCard } from '../components/product/ProductCard'
import type { Brand, Category, PageResponse, ProductSummary } from '../types/api'

function catalogErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
      return "Le serveur API est injoignable. Démarrez le backend (Quarkus sur le port 8080) et lancez le frontend avec npm run dev (proxy /api). Si vous utilisez npm run preview, le proxy est aussi configuré vers localhost:8080."
    }
    const status = err.response?.status
    const body = err.response?.data as { message?: string } | undefined
    if (status === 404) {
      return "Route API introuvable (404). Vérifiez que le backend expose /api/catalog/products."
    }
    return body?.message ?? err.message ?? `Erreur HTTP ${status ?? ''}`.trim()
  }
  return 'Impossible de charger le catalogue.'
}

export function CatalogPage() {
  const [params, setParams] = useSearchParams()
  const page = Number(params.get('page') ?? '0')
  const q = params.get('q') ?? ''
  const categoryId = params.get('categoryId') ?? ''
  const brandId = params.get('brandId') ?? ''
  const sort = params.get('sort') ?? 'new'
  const inStock = params.get('inStock') === '1'

  const [data, setData] = useState<PageResponse<ProductSummary> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [brands, setBrands] = useState<Brand[]>([])

  useEffect(() => {
    api
      .get<Category[]>('/catalog/categories')
      .then((r) => setCategories(r.data))
      .catch(() => setCategories([]))
    api
      .get<Brand[]>('/catalog/brands')
      .then((r) => setBrands(r.data))
      .catch(() => setBrands([]))
  }, [])

  useEffect(() => {
    const search = new URLSearchParams()
    search.set('page', String(page))
    search.set('size', '12')
    if (q) search.set('q', q)
    if (categoryId) search.set('categoryId', categoryId)
    if (brandId) search.set('brandId', brandId)
    if (sort) search.set('sort', sort)
    if (inStock) search.set('inStock', 'true')

    let cancelled = false
    setLoading(true)
    setError(null)

    api
      .get<PageResponse<ProductSummary>>(`/catalog/products?${search.toString()}`)
      .then((r) => {
        if (!cancelled) {
          setData(r.data)
          setError(null)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setData(null)
          setError(catalogErrorMessage(err))
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [page, q, categoryId, brandId, sort, inStock])

  function update(key: string, value: string | null) {
    const next = new URLSearchParams(params)
    if (value === null || value === '') next.delete(key)
    else next.set(key, value)
    if (key !== 'page') next.set('page', '0')
    setParams(next)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-semibold text-slate-900">Notre boutique</h1>
        <p className="text-sm text-slate-600">Parcourez les articles, filtrez par rayon ou marque, payez en F CFA.</p>
      </div>

      <div className="mt-8 flex flex-col gap-8 lg:flex-row">
        <aside className="w-full shrink-0 space-y-4 lg:w-64">
          <input
            type="search"
            placeholder="Chercher un article…"
            defaultValue={q}
            onKeyDown={(e) => {
              if (e.key === 'Enter') update('q', (e.target as HTMLInputElement).value)
            }}
            className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm outline-none ring-amber-500/30 focus:ring-2"
          />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Rayon</p>
            <select
              className="mt-2 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm"
              value={categoryId}
              onChange={(e) => update('categoryId', e.target.value)}
            >
              <option value="">Toutes</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Marque</p>
            <select
              className="mt-2 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm"
              value={brandId}
              onChange={(e) => update('brandId', e.target.value)}
            >
              <option value="">Toutes</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={inStock} onChange={(e) => update('inStock', e.target.checked ? '1' : null)} />
            En stock uniquement
          </label>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Tri</p>
            <select
              className="mt-2 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm"
              value={sort}
              onChange={(e) => update('sort', e.target.value)}
            >
              <option value="new">Nouveautés</option>
              <option value="popular">Popularité</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
            </select>
          </div>
        </aside>

        <div className="flex-1">
          {loading && <p className="text-sm text-slate-500">Chargement…</p>}
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-950"
            >
              <p className="font-semibold">La boutique est momentanément indisponible</p>
              <p className="mt-2 leading-relaxed text-amber-900/90">{error}</p>
            </div>
          )}
          {!loading && !error && data && (
            <>
              <p className="text-xs text-slate-500">
                {data.totalElements} article{data.totalElements > 1 ? 's' : ''}
              </p>
              {data.content.length === 0 ? (
                <p className="mt-6 text-sm text-slate-600">Aucun produit ne correspond à ces critères.</p>
              ) : (
                <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {data.content.map((p) => (
                    <ProductCard key={p.id} p={p} />
                  ))}
                </div>
              )}
              <div className="mt-10 flex justify-center gap-2">
                <button
                  type="button"
                  disabled={page <= 0}
                  onClick={() => update('page', String(page - 1))}
                  className="rounded-full border border-stone-200 px-4 py-2 text-sm disabled:opacity-40"
                >
                  Précédent
                </button>
                <button
                  type="button"
                  disabled={page + 1 >= data.totalPages}
                  onClick={() => update('page', String(page + 1))}
                  className="rounded-full border border-stone-200 px-4 py-2 text-sm disabled:opacity-40"
                >
                  Suivant
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
