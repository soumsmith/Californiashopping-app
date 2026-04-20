import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../lib/api'
import { apiErrorMessage } from '../../lib/apiError'
import { stockAlertBadge } from '../../lib/adminIvorianCopy'
import { formatFcfa } from '../../lib/formatMoney'
import type { PageResponse, ProductDetail } from '../../types/api'

function stockBadge(p: ProductDetail) {
  if (p.stockQuantity === 0) return stockAlertBadge('OUT_OF_STOCK')
  if (p.stockQuantity <= (p.lowStockThreshold ?? 0)) return stockAlertBadge('LOW_STOCK')
  return {
    label: 'OK',
    className: 'inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800',
  }
}

export function AdminProductsPage() {
  const [page, setPage] = useState(0)
  const [q, setQ] = useState('')
  const [data, setData] = useState<PageResponse<ProductDetail> | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const size = 15

  const load = () => {
    setErr(null)
    api
      .get<PageResponse<ProductDetail>>('/admin/products', { params: { page, size, q: q || undefined } })
      .then((r) => setData(r.data))
      .catch((e) => setErr(apiErrorMessage(e)))
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- recharger quand page/q changent
  }, [page, q])

  const deactivate = async (id: number, name: string) => {
    if (
      !confirm(
        `Retirer « ${name} » de la vitrine ? L’article reste en base mais les clients ne le verront plus.`,
      )
    )
      return
    try {
      await api.delete(`/admin/products/${id}`)
      load()
    } catch (e) {
      setErr(apiErrorMessage(e))
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">Articles & publication</h1>
          <p className="mt-1 text-sm text-slate-600">
            Publiez ou retirez vos articles de la vitrine, vérifiez la disponibilité et accédez à
            l’approvisionnement.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/approvisionnement"
            className="inline-flex items-center justify-center rounded-xl border border-amber-700 px-4 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-50"
          >
            Approvisionner le stock
          </Link>
          <Link
            to="/admin/produits/nouveau"
            className="inline-flex items-center justify-center rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
          >
            Publier un nouvel article
          </Link>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input
          type="search"
          placeholder="Chercher un article par nom…"
          value={q}
          onChange={(e) => {
            setPage(0)
            setQ(e.target.value)
          }}
          className="min-w-[200px] rounded-lg border border-stone-200 px-3 py-2 text-sm"
        />
      </div>

      {err && <p className="mt-4 text-sm text-red-600">{err}</p>}

      <div className="mt-6 overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Réf.</th>
              <th className="px-4 py-3">Libellé</th>
              <th className="px-4 py-3">Rayon</th>
              <th className="px-4 py-3">Prix (F CFA)</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Disponibilité</th>
              <th className="px-4 py-3">Vitrine</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {data?.content.map((p) => {
              const badge = stockBadge(p)
              return (
                <tr key={p.id} className="hover:bg-stone-50/80">
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.sku}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{p.name}</td>
                  <td className="px-4 py-3 text-slate-600">{p.categoryName ?? '—'}</td>
                  <td className="px-4 py-3">{formatFcfa(p.price)}</td>
                  <td className="px-4 py-3">
                    {p.stockQuantity}
                    {p.lowStockThreshold != null && (
                      <span className="ml-1 text-xs text-slate-400">/ seuil {p.lowStockThreshold}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={badge.className}>{badge.label}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        p.active
                          ? 'inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700'
                          : 'inline-flex items-center rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-slate-600'
                      }
                    >
                      {p.active ? 'Publié' : 'Masqué'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                    <Link to={`/admin/produits/${p.id}`} className="text-amber-800 hover:underline">
                      Modifier
                    </Link>
                    <button
                      type="button"
                      onClick={() => deactivate(p.id, p.name)}
                      className="text-slate-500 hover:text-red-700"
                    >
                      Retirer vitrine
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {data && data.content.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-slate-500">Aucun article pour l’instant.</p>
        )}
      </div>

      {data && data.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
          <span>
            Page {data.page + 1} / {data.totalPages} ({data.totalElements} articles)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="rounded-lg border border-stone-200 px-3 py-1 disabled:opacity-40"
            >
              Précédent
            </button>
            <button
              type="button"
              disabled={page >= data.totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-stone-200 px-3 py-1 disabled:opacity-40"
            >
              Suivant
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
