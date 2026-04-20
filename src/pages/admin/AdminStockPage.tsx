import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../lib/api'
import { apiErrorMessage } from '../../lib/apiError'
import { stockAlertBadge, stockReasonLabel } from '../../lib/adminIvorianCopy'
import {
  STOCK_REASONS,
  type PageResponse,
  type ProductDetail,
  type StockAlert,
  type StockMovement,
} from '../../types/api'

type AdjustForm = {
  productId: string
  delta: string
  reason: string
  note: string
}

const emptyForm: AdjustForm = {
  productId: '',
  delta: '',
  reason: 'RESTOCK',
  note: '',
}

export function AdminStockPage() {
  const [products, setProducts] = useState<ProductDetail[]>([])
  const [alerts, setAlerts] = useState<StockAlert[]>([])
  const [journal, setJournal] = useState<StockMovement[]>([])
  const [form, setForm] = useState<AdjustForm>(emptyForm)
  const [search, setSearch] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const loadAll = async () => {
    setErr(null)
    try {
      const [pRes, aRes, jRes] = await Promise.all([
        api.get<PageResponse<ProductDetail>>('/admin/products', { params: { page: 0, size: 200 } }),
        api.get<StockAlert[]>('/admin/stock/alerts'),
        api.get<PageResponse<StockMovement>>('/admin/stock/movements', { params: { page: 0, size: 25 } }),
      ])
      setProducts(pRes.data.content)
      setAlerts(aRes.data)
      setJournal(jRes.data.content)
    } catch (e) {
      setErr(apiErrorMessage(e))
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const filteredProducts = useMemo(() => {
    const s = search.trim().toLowerCase()
    if (!s) return products
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(s) ||
        p.sku.toLowerCase().includes(s) ||
        (p.categoryName ?? '').toLowerCase().includes(s),
    )
  }, [products, search])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    setMsg(null)
    if (!form.productId) {
      setErr('Choisissez un article.')
      return
    }
    const delta = Number.parseInt(form.delta, 10)
    if (!Number.isFinite(delta) || delta === 0) {
      setErr('Quantité invalide : indiquez un nombre différent de zéro.')
      return
    }
    setBusy(true)
    try {
      await api.post(`/admin/products/${form.productId}/stock-adjustments`, {
        delta,
        reason: form.reason,
        note: form.note.trim() || null,
      })
      setForm({ ...emptyForm, productId: form.productId, reason: form.reason })
      setMsg('Mouvement enregistré et stock mis à jour.')
      await loadAll()
    } catch (e) {
      setErr(apiErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const quickAdjust = async (productId: number, delta: number) => {
    setErr(null)
    setMsg(null)
    try {
      await api.post(`/admin/products/${productId}/stock-adjustments`, {
        delta,
        reason: delta > 0 ? 'RESTOCK' : 'WITHDRAW',
        note: 'Ajustement rapide depuis la fiche alerte',
      })
      setMsg(`Stock ajusté de ${delta > 0 ? '+' : ''}${delta}.`)
      await loadAll()
    } catch (e) {
      setErr(apiErrorMessage(e))
    }
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-2xl font-semibold text-slate-900">
          Approvisionnement & gestion du stock
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Enregistrez vos réceptions fournisseur, ajustez les inventaires et surveillez les ruptures.
          Chaque mouvement est tracé dans l’historique.
        </p>
      </div>

      {err && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>
      )}
      {msg && (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {msg}
        </p>
      )}

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800">Saisir un mouvement de stock</h2>
          <p className="mt-1 text-xs text-slate-500">
            Positif pour une entrée (réception fournisseur, retour), négatif pour une sortie (perte, casse).
          </p>
          <form onSubmit={submit} className="mt-4 space-y-3">
            <label className="block text-sm">
              <span className="font-medium text-slate-700">Article</span>
              <select
                required
                value={form.productId}
                onChange={(e) => setForm((f) => ({ ...f, productId: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
              >
                <option value="">— Choisir un article —</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.sku} · {p.name} (stock {p.stockQuantity})
                  </option>
                ))}
              </select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="font-medium text-slate-700">Variation (+ ou −)</span>
                <input
                  required
                  type="number"
                  inputMode="numeric"
                  value={form.delta}
                  onChange={(e) => setForm((f) => ({ ...f, delta: e.target.value }))}
                  placeholder="Ex. 12 ou -3"
                  className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                />
              </label>
              <label className="block text-sm">
                <span className="font-medium text-slate-700">Motif</span>
                <select
                  value={form.reason}
                  onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                >
                  {STOCK_REASONS.map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block text-sm">
              <span className="font-medium text-slate-700">Note (facultatif)</span>
              <input
                value={form.note}
                onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                placeholder="Ex. Livraison Manfrotto bon de commande #1245"
                className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800 disabled:opacity-60"
            >
              {busy ? 'Enregistrement…' : 'Enregistrer le mouvement'}
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-800">Articles à réapprovisionner</h2>
            <span className="text-xs text-slate-500">{alerts.length} alerte(s)</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Ruptures et stocks sous seuil — boutons rapides ±5.</p>
          <ul className="mt-4 divide-y divide-stone-100">
            {alerts.length === 0 && (
              <li className="py-3 text-sm text-emerald-700">
                Aucun article en alerte — vos stocks sont sains.
              </li>
            )}
            {alerts.map((a) => {
              const badge = stockAlertBadge(a.status)
              return (
                <li key={a.productId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{a.name}</p>
                    <p className="text-xs text-slate-500">
                      {a.categoryName ?? 'Sans rayon'} · stock {a.stockQuantity} / seuil{' '}
                      {a.lowStockThreshold}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={badge.className}>{badge.label}</span>
                    <button
                      type="button"
                      onClick={() => quickAdjust(a.productId, 5)}
                      className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                      +5
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...emptyForm, productId: String(a.productId) })}
                      className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                    >
                      Saisir manuellement
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">État du stock par article</h2>
            <p className="text-xs text-slate-500">
              Vue rapide de l’ensemble du catalogue ({products.length} articles).
            </p>
          </div>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrer par nom, SKU ou rayon…"
            className="min-w-[220px] rounded-lg border border-stone-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">Réf.</th>
                <th className="px-3 py-2">Libellé</th>
                <th className="px-3 py-2">Rayon</th>
                <th className="px-3 py-2">Stock</th>
                <th className="px-3 py-2">Seuil</th>
                <th className="px-3 py-2">État</th>
                <th className="px-3 py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredProducts.map((p) => {
                const status =
                  p.stockQuantity === 0
                    ? 'OUT_OF_STOCK'
                    : p.stockQuantity <= (p.lowStockThreshold ?? 0)
                      ? 'LOW_STOCK'
                      : null
                const badge = status ? stockAlertBadge(status) : null
                return (
                  <tr key={p.id} className="hover:bg-stone-50/80">
                    <td className="px-3 py-2 font-mono text-xs text-slate-600">{p.sku}</td>
                    <td className="px-3 py-2 font-medium text-slate-900">{p.name}</td>
                    <td className="px-3 py-2 text-slate-600">{p.categoryName ?? '—'}</td>
                    <td className="px-3 py-2 font-semibold text-slate-900">{p.stockQuantity}</td>
                    <td className="px-3 py-2 text-slate-500">{p.lowStockThreshold ?? '—'}</td>
                    <td className="px-3 py-2">
                      {badge ? (
                        <span className={badge.className}>{badge.label}</span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                          OK
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => setForm({ ...emptyForm, productId: String(p.id) })}
                        className="text-xs font-semibold text-amber-800 hover:underline"
                      >
                        Approvisionner
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">Historique des mouvements (25 derniers)</h2>
          <Link
            to="/admin/produits"
            className="text-xs font-medium text-amber-700 hover:text-amber-800"
          >
            Gérer les fiches articles →
          </Link>
        </div>
        <ul className="mt-4 divide-y divide-stone-100">
          {journal.length === 0 && (
            <li className="py-3 text-sm text-slate-500">Aucun mouvement enregistré pour l’instant.</li>
          )}
          {journal.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
              <div>
                <p className="font-medium text-slate-900">
                  {m.productName}{' '}
                  <span className="font-mono text-xs text-slate-500">({m.productSku})</span>
                </p>
                <p className="text-xs text-slate-500">
                  {new Date(m.createdAt).toLocaleString('fr-CI')} · {stockReasonLabel(m.reason)}
                  {m.performedByEmail && ` · par ${m.performedByEmail}`}
                </p>
                {m.note && <p className="text-xs italic text-slate-500">« {m.note} »</p>}
              </div>
              <div className="text-right">
                <p
                  className={
                    m.delta > 0
                      ? 'font-semibold text-emerald-700'
                      : 'font-semibold text-red-700'
                  }
                >
                  {m.delta > 0 ? '+' : ''}
                  {m.delta}
                </p>
                <p className="text-xs text-slate-500">stock après : {m.stockAfter}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
