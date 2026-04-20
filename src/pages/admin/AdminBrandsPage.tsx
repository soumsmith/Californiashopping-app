import { useEffect, useState } from 'react'
import { AdminImageField } from '../../components/admin/AdminImageField'
import api from '../../lib/api'
import { apiErrorMessage } from '../../lib/apiError'
import type { Brand } from '../../types/api'

type FormState = { name: string; slug: string; logoUrl: string }

const emptyForm: FormState = { name: '', slug: '', logoUrl: '' }

export function AdminBrandsPage() {
  const [list, setList] = useState<Brand[]>([])
  const [form, setForm] = useState<FormState>(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const load = () => {
    api.get<Brand[]>('/admin/brands').then((r) => setList(r.data))
  }

  useEffect(() => {
    load()
  }, [])

  const startEdit = (b: Brand) => {
    setEditingId(b.id)
    setForm({
      name: b.name,
      slug: b.slug,
      logoUrl: b.logoUrl ?? '',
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
      setErr('Le nom de la marque et le lien web (slug) sont obligatoires.')
      return
    }
    const body = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      logoUrl: form.logoUrl.trim() || null,
    }
    try {
      if (editingId != null) {
        await api.put(`/admin/brands/${editingId}`, body)
      } else {
        await api.post('/admin/brands', body)
      }
      cancelEdit()
      load()
    } catch (e) {
      setErr(apiErrorMessage(e))
    }
  }

  const remove = async (b: Brand) => {
    if (!confirm(`Supprimer la marque « ${b.name} » ?`)) return
    try {
      await api.delete(`/admin/brands/${b.id}`)
      load()
    } catch (e) {
      setErr(apiErrorMessage(e))
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-slate-900">Marques</h1>
      <p className="mt-1 text-sm text-slate-600">
        Les enseignes ou fabricants affichés sur vos fiches articles (Samsung, Nido…).
      </p>

      {err && <p className="mt-4 text-sm text-red-600">{err}</p>}

      <form
        onSubmit={submit}
        className="mt-8 rounded-xl border border-stone-200 bg-stone-50/50 p-6 space-y-4"
      >
        <h2 className="text-sm font-semibold text-slate-800">
          {editingId != null ? `Modifier la marque (réf. ${editingId})` : 'Nouvelle marque'}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Nom de la marque</span>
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
        <AdminImageField
          purpose="brand"
          label="Logo"
          value={form.logoUrl}
          onChange={(url) => setForm((f) => ({ ...f, logoUrl: url }))}
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
          >
            {editingId != null ? 'Enregistrer' : 'Ajouter la marque'}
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
              <th className="px-4 py-3">Marque</th>
              <th className="px-4 py-3">Lien web</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {list.map((b) => (
              <tr key={b.id} className="hover:bg-stone-50/80">
                <td className="px-4 py-3 font-medium text-slate-900">{b.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-600">{b.slug}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => startEdit(b)}
                    className="text-amber-800 hover:underline"
                  >
                    Modifier
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(b)}
                    className="text-slate-500 hover:text-red-700"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
