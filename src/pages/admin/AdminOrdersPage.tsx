import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../../lib/api'
import { apiErrorMessage } from '../../lib/apiError'
import { formatFcfa } from '../../lib/formatMoney'
import { deliveryStatusLabel, orderStatusLabel } from '../../lib/adminIvorianCopy'
import { ORDER_STATUSES, type AdminOrderSummary, type PageResponse } from '../../types/api'

export function AdminOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [page, setPage] = useState(0)
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') ?? '')
  const [data, setData] = useState<PageResponse<AdminOrderSummary> | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const size = 20

  useEffect(() => {
    const param = searchParams.get('status') ?? ''
    setStatusFilter((current) => (current === param ? current : param))
    setPage(0)
  }, [searchParams])

  const load = () => {
    setErr(null)
    api
      .get<PageResponse<AdminOrderSummary>>('/admin/orders', {
        params: {
          page,
          size,
          status: statusFilter || undefined,
        },
      })
      .then((r) => setData(r.data))
      .catch((e) => setErr(apiErrorMessage(e)))
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, statusFilter])

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-slate-900">Suivi des commandes</h1>
      <p className="mt-1 text-sm text-slate-600">
        Filtrez par état, ouvrez une commande pour encaisser, expédier ou suivre le colis chez le client.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          Étape commande
          <select
            value={statusFilter}
            onChange={(e) => {
              setPage(0)
              setStatusFilter(e.target.value)
              if (e.target.value) {
                setSearchParams({ status: e.target.value })
              } else {
                setSearchParams({})
              }
            }}
            className="rounded-lg border border-stone-200 px-3 py-2"
          >
            <option value="">Toutes</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {orderStatusLabel(s)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {err && <p className="mt-4 text-sm text-red-600">{err}</p>}

      <div className="mt-6 overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Réf. commande</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">État</th>
              <th className="px-4 py-3">Colis</th>
              <th className="px-4 py-3 text-right">Montant</th>
              <th className="px-4 py-3 text-right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {data?.content.map((o) => (
              <tr key={o.id} className="hover:bg-stone-50/80">
                <td className="px-4 py-3 font-mono text-xs font-medium text-slate-900">{o.orderNumber}</td>
                <td className="px-4 py-3 text-slate-600">
                  {new Date(o.createdAt).toLocaleString('fr-CI')}
                </td>
                <td className="px-4 py-3">{orderStatusLabel(o.status)}</td>
                <td className="px-4 py-3 text-slate-600">{deliveryStatusLabel(o.deliveryStatus)}</td>
                <td className="px-4 py-3 text-right font-medium">{formatFcfa(o.grandTotal)}</td>
                <td className="px-4 py-3 text-right">
                  <Link to={`/admin/commandes/${o.id}`} className="text-amber-800 hover:underline">
                    Ouvrir
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && data.content.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-slate-500">Pas encore de commande client.</p>
        )}
      </div>

      {data && data.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
          <span>
            Page {data.page + 1} / {data.totalPages}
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
