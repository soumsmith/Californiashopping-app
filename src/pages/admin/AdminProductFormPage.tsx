import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import { AdminProductImagesSection } from '../../components/admin/AdminProductImagesSection'
import api from '../../lib/api'
import { apiErrorMessage } from '../../lib/apiError'
import { resolveAdminProductEditId } from '../../lib/adminProductRouteId'
import type { Brand, Category, ProductDetail } from '../../types/api'

type FormState = {
  sku: string
  name: string
  slug: string
  description: string
  price: string
  compareAtPrice: string
  stockQuantity: string
  lowStockThreshold: string
  brandId: string
  categoryId: string
  active: boolean
  featured: boolean
}

const empty: FormState = {
  sku: '',
  name: '',
  slug: '',
  description: '',
  price: '',
  compareAtPrice: '',
  stockQuantity: '0',
  lowStockThreshold: '5',
  brandId: '',
  categoryId: '',
  active: true,
  featured: false,
}

export function AdminProductFormPage() {
  const { id } = useParams<{ id: string }>()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const isNew = id === 'nouveau' || pathname.endsWith('/produits/nouveau')
  const [form, setForm] = useState<FormState>(empty)
  const [brands, setBrands] = useState<Brand[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(!isNew)

  const editProductId = useMemo(
    () => resolveAdminProductEditId(id, pathname, isNew),
    [id, pathname, isNew],
  )

  useEffect(() => {
    api.get<Brand[]>('/admin/brands').then((r) => setBrands(r.data))
    api.get<Category[]>('/admin/categories').then((r) => setCategories(r.data))
  }, [])

  useEffect(() => {
    if (isNew || !id) {
      setLoading(false)
      return
    }
    const numId = Number(id)
    if (Number.isNaN(numId)) {
      setErr('Référence article invalide.')
      setLoading(false)
      return
    }
    setLoading(true)
    api
      .get<ProductDetail>(`/admin/products/${numId}`)
      .then((r) => {
        const p = r.data
        setForm({
          sku: p.sku,
          name: p.name,
          slug: p.slug,
          description: p.description ?? '',
          price: String(p.price),
          compareAtPrice: p.compareAtPrice != null ? String(p.compareAtPrice) : '',
          stockQuantity: String(p.stockQuantity),
          lowStockThreshold: String(p.lowStockThreshold ?? 5),
          brandId: p.brandId != null ? String(p.brandId) : '',
          categoryId: p.categoryId != null ? String(p.categoryId) : '',
          active: p.active,
          featured: p.featured,
        })
      })
      .catch((e) => setErr(apiErrorMessage(e)))
      .finally(() => setLoading(false))
  }, [id, isNew])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    const price = Number(form.price.replace(',', '.'))
    const stock = Number.parseInt(form.stockQuantity, 10)
    const lowStockThreshold = Number.parseInt(form.lowStockThreshold, 10)
    if (!form.sku.trim() || !form.name.trim() || !form.slug.trim()) {
      setErr('La référence, le libellé et le lien web sont obligatoires.')
      return
    }
    if (Number.isNaN(price) || price < 0) {
      setErr('Montant en francs CFA incorrect.')
      return
    }
    if (Number.isNaN(stock) || stock < 0) {
      setErr('Quantité en stock incorrecte.')
      return
    }
    if (Number.isNaN(lowStockThreshold) || lowStockThreshold < 0) {
      setErr('Seuil d’alerte stock incorrect (entier positif ou zéro).')
      return
    }
    const compareRaw = form.compareAtPrice.trim()
    const compareAtPrice = compareRaw === '' ? null : Number(compareRaw.replace(',', '.'))
    if (compareAtPrice !== null && (Number.isNaN(compareAtPrice) || compareAtPrice < 0)) {
      setErr('Ancien prix (promo) incorrect.')
      return
    }
    const body = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim() || null,
      price,
      compareAtPrice,
      stockQuantity: stock,
      lowStockThreshold,
      brandId: form.brandId ? Number(form.brandId) : null,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      active: form.active,
      featured: form.featured,
    }
    try {
      if (isNew) {
        await api.post('/admin/products', body)
      } else {
        await api.put(`/admin/products/${id}`, body)
      }
      navigate('/admin/produits')
    } catch (e) {
      setErr(apiErrorMessage(e))
    }
  }

  if (loading) {
    return <p className="text-sm text-slate-500">Chargement en cours…</p>
  }

  return (
    <div>
      <Link to="/admin/produits" className="text-xs font-medium text-amber-700 hover:text-amber-800">
        ← Retour à la liste des articles
      </Link>
      <h1 className="mt-4 font-display text-2xl font-semibold text-slate-900">
        {isNew ? 'Nouvel article' : 'Modifier l’article'}
      </h1>

      {err && <p className="mt-4 text-sm text-red-600">{err}</p>}

      <form onSubmit={submit} className="mt-8 max-w-2xl space-y-4">
        <fieldset className="rounded-2xl border-2 border-amber-400 bg-amber-50/30 p-4 shadow-sm">
          <legend className="px-2 text-sm font-bold text-amber-950">Photos de l’article</legend>
          {isNew ? (
            <p className="text-sm text-slate-700">
              <span className="font-semibold text-amber-900">Étape 1 :</span> remplissez les champs ci-dessous et
              cliquez sur « Mettre en ligne ».{' '}
              <span className="font-semibold text-amber-900">Étape 2 :</span> rouvrez l’article depuis la liste pour
              envoyer des photos (fichiers JPEG, PNG…).
            </p>
          ) : editProductId != null ? (
            <AdminProductImagesSection productId={editProductId} />
          ) : (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
              <p className="font-semibold">Impossible d’associer des photos à cet écran.</p>
              <p className="mt-1">
                Ouvrez la modification depuis{' '}
                <Link to="/admin/produits" className="font-medium underline">
                  la liste des articles
                </Link>{' '}
                (lien « Modifier »). Paramètre d’URL reçu : <code className="rounded bg-white px-1">{id ?? '∅'}</code>
              </p>
            </div>
          )}
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Référence article</span>
            <input
              required
              value={form.sku}
              onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Lien web (slug)</span>
            <input
              required
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
            />
          </label>
        </div>
        <label className="block text-sm">
          <span className="font-medium text-slate-700">Libellé</span>
          <input
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm">
          <span className="font-medium text-slate-700">Descriptif</span>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Prix (F CFA)</span>
            <input
              required
              inputMode="decimal"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Ancien prix promo (facultatif)</span>
            <input
              inputMode="decimal"
              value={form.compareAtPrice}
              onChange={(e) => setForm((f) => ({ ...f, compareAtPrice: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
            />
          </label>
        </div>
        <div className="grid gap-4 rounded-xl border border-stone-200 bg-stone-50/60 p-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Quantité en stock (départ)</span>
            <input
              required
              type="number"
              min={0}
              value={form.stockQuantity}
              onChange={(e) => setForm((f) => ({ ...f, stockQuantity: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
            />
            <span className="mt-1 block text-xs text-slate-500">
              Pour les entrées et sorties au quotidien, utilisez plutôt l’écran Approvisionnement.
            </span>
          </label>
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Seuil d’alerte stock</span>
            <input
              required
              type="number"
              min={0}
              value={form.lowStockThreshold}
              onChange={(e) => setForm((f) => ({ ...f, lowStockThreshold: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
            />
            <span className="mt-1 block text-xs text-slate-500">
              L’article apparaîtra dans les alertes du tableau de bord lorsque le stock descendra à ce seuil.
            </span>
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Marque</span>
            <select
              value={form.brandId}
              onChange={(e) => setForm((f) => ({ ...f, brandId: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
            >
              <option value="">— Pas de marque —</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Rayon</span>
            <select
              value={form.categoryId}
              onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
            >
              <option value="">— Choisir un rayon —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
            />
            Visible sur la vitrine
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
            />
            À la une (page d’accueil)
          </label>
        </div>
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            className="rounded-xl bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-800"
          >
            {isNew ? 'Mettre en ligne' : 'Enregistrer les changements'}
          </button>
          <Link
            to="/admin/produits"
            className="rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-medium text-slate-700"
          >
            Annuler
          </Link>
        </div>
      </form>
    </div>
  )
}
