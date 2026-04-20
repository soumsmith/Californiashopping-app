import { useEffect, useState } from 'react'
import { AdminImageField } from '../../components/admin/AdminImageField'
import api from '../../lib/api'
import { apiErrorMessage } from '../../lib/apiError'
import type { Category } from '../../types/api'

type FormState = {
  name: string
  slug: string
  description: string
  imageUrl: string
  parentId: string
}

const emptyForm: FormState = {
  name: '',
  slug: '',
  description: '',
  imageUrl: '',
  parentId: '',
}

export function AdminCategoriesPage() {
  const [list, setList] = useState<Category[]>([])
  const [form, setForm] = useState<FormState>(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const load = () => {
    api.get<Category[]>('/admin/categories').then((r) => setList(r.data))
  }

  useEffect(() => {
    load()
  }, [])

  const startEdit = (c: Category) => {
    setEditingId(c.id)
    setForm({
      name: c.name,
      slug: c.slug,
      description: c.description ?? '',
      imageUrl: c.imageUrl ?? '',
      parentId: c.parentId != null ? String(c.parentId) : '',
    })
    setErr(null)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyForm)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    if (!form.name.trim() || !form.slug.trim()) {
      setErr('Le nom du rayon et le lien web (slug) sont obligatoires.')
      return
    }
    const body = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim() || null,
      imageUrl: form.imageUrl.trim() || null,
      parentId: form.parentId ? Number(form.parentId) : null,
    }
    try {
      if (editingId != null) {
        await api.put(`/admin/categories/${editingId}`, body)
      } else {
        await api.post('/admin/categories', body)
      }
      cancelEdit()
      load()
    } catch (e) {
      setErr(apiErrorMessage(e))
    }
  }

  const remove = async (c: Category) => {
    if (!confirm(`Supprimer le rayon « ${c.name} » ?`)) return
    try {
      await api.delete(`/admin/categories/${c.id}`)
      load()
    } catch (e) {
      setErr(apiErrorMessage(e))
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-slate-900">Rayons</h1>
      <p className="mt-1 text-sm text-slate-600">
        Les rayons classent vos articles comme en supermarché (ex. Électronique, Mode, Maison).
      </p>

      {err && <p className="mt-4 text-sm text-red-600">{err}</p>}

      <form
        onSubmit={submit}
        className="mt-8 rounded-xl border border-stone-200 bg-stone-50/50 p-6 space-y-4"
      >
        <h2 className="text-sm font-semibold text-slate-800">
          {editingId != null ? `Modifier le rayon (réf. ${editingId})` : 'Nouveau rayon'}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Nom du rayon</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Lien web (slug)</span>
            <input
              required
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm"
            />
          </label>
        </div>
        <label className="block text-sm">
          <span className="font-medium text-slate-700">Petit descriptif</span>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <AdminImageField
              purpose="category"
              label="Visuel du rayon"
              value={form.imageUrl}
              onChange={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
            />
          </div>
          <label className="block text-sm sm:col-span-2">
            <span className="font-medium text-slate-700">Rayon parent (sous-rayon)</span>
            <select
              value={form.parentId}
              onChange={(e) => setForm((f) => ({ ...f, parentId: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm"
            >
              <option value="">— Rayon principal (pas de parent) —</option>
              {list
                .filter((c) => c.id !== editingId)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </label>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
          >
            {editingId != null ? 'Enregistrer' : 'Ajouter le rayon'}
          </button>
          {editingId != null && (
            <button
              type="button"
              onClick={cancelEdit}
              className="rounded-lg border border-stone-300 px-4 py-2 text-sm text-slate-700"
            >
              Annuler
            </button>
          )}
        </div>
      </form>

      <div className="mt-10 overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Rayon</th>
              <th className="px-4 py-3">Lien web</th>
              <th className="px-4 py-3">Rattaché à</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {list.map((c) => {
              const parent = list.find((x) => x.id === c.parentId)
              return (
                <tr key={c.id} className="hover:bg-stone-50/80">
                  <td className="px-4 py-3 font-medium text-slate-900">{c.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{c.slug}</td>
                  <td className="px-4 py-3 text-slate-600">{parent?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => startEdit(c)}
                      className="text-amber-800 hover:underline"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(c)}
                      className="text-slate-500 hover:text-red-700"
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
