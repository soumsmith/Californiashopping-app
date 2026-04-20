import { useCallback, useEffect, useState } from 'react'
import api from '../../lib/api'
import { apiErrorMessage } from '../../lib/apiError'
import { IMAGE_HINTS } from '../../lib/imageUploadHints'
import { CatalogImage } from '../media/CatalogImage'
import { uploadAdminImage } from '../../lib/uploadAdminImage'
import type { ProductDetail } from '../../types/api'

type Props = {
  productId: number
}

/** Charge la galerie côté serveur (indépendant du formulaire) pour éviter les écrans sans bloc photos. */
export function AdminProductImagesSection({ productId }: Props) {
  const [detail, setDetail] = useState<ProductDetail | null>(null)
  const [loadErr, setLoadErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [hint, setHint] = useState<string | null>(null)
  const guide = IMAGE_HINTS.product

  const reload = useCallback(() => {
    setLoadErr(null)
    return api
      .get<ProductDetail>(`/admin/products/${productId}`)
      .then((r) => {
        const p = r.data
        setDetail({ ...p, images: p.images ?? [] })
      })
      .catch((e) => setLoadErr(apiErrorMessage(e)))
  }, [productId])

  useEffect(() => {
    reload()
  }, [reload])

  const images = detail?.images ?? []

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setErr(null)
    setHint(null)
    setBusy(true)
    try {
      const up = await uploadAdminImage(file, 'product')
      const { data } = await api.post<ProductDetail>(`/admin/products/${productId}/images`, {
        url: up.url,
        primary: images.length === 0,
      })
      setDetail({ ...data, images: data.images ?? [] })
      setHint(up.coherenceHint)
    } catch (e) {
      setErr(apiErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const remove = async (imageId: number) => {
    if (!confirm('Retirer cette photo de l’article ?')) return
    try {
      const { data } = await api.delete<ProductDetail>(`/admin/products/${productId}/images/${imageId}`)
      setDetail({ ...data, images: data.images ?? [] })
    } catch (e) {
      setErr(apiErrorMessage(e))
    }
  }

  const makePrimary = async (imageId: number) => {
    try {
      const { data } = await api.post<ProductDetail>(
        `/admin/products/${productId}/images/${imageId}/primary`,
        {},
      )
      setDetail({ ...data, images: data.images ?? [] })
    } catch (e) {
      setErr(apiErrorMessage(e))
    }
  }

  if (loadErr) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50/80 p-3 text-sm text-red-800">
        <p className="font-semibold">Photos indisponibles</p>
        <p className="mt-1">{loadErr}</p>
      </div>
    )
  }

  if (!detail) {
    return (
      <div className="rounded-lg border border-stone-200 bg-stone-50/80 p-3 text-sm text-slate-600">
        Chargement de la galerie photos…
      </div>
    )
  }

  return (
    <div className="mt-1 space-y-3">
      <p className="text-xs text-slate-600">
        Ajoutez une ou plusieurs images — la première peut servir de photo principale sur la vitrine.
      </p>
      <div className="rounded-lg border border-amber-100 bg-amber-50/40 px-3 py-2 text-xs text-amber-950">
        <p className="font-semibold">{guide.title}</p>
        <ul className="mt-1 list-disc space-y-0.5 pl-4">
          {guide.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </div>
      <label className="mt-4 block text-sm">
        <span className="font-medium text-slate-800">Choisir un fichier sur l’ordinateur</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          disabled={busy}
          onChange={upload}
          className="mt-2 block w-full text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-amber-600 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-amber-700"
        />
      </label>
      {busy && <p className="mt-2 text-xs text-slate-500">Envoi en cours…</p>}
      {err && <p className="mt-2 text-xs text-red-600">{err}</p>}
      {hint && <p className="mt-2 text-xs text-slate-600">{hint}</p>}

      <ul className="mt-4 flex flex-wrap gap-3">
        {images.map((im) => (
          <li
            key={im.id}
            className="relative w-28 overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm"
          >
            <CatalogImage src={im.url} alt="" className="aspect-square w-full object-cover" />
            {im.primary && (
              <span className="absolute left-1 top-1 rounded bg-amber-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                Principale
              </span>
            )}
            <div className="flex flex-col gap-1 border-t border-stone-100 p-1">
              {!im.primary && (
                <button
                  type="button"
                  onClick={() => makePrimary(im.id)}
                  className="text-[10px] font-medium text-amber-800 hover:underline"
                >
                  Mettre en couverture
                </button>
              )}
              <button
                type="button"
                onClick={() => remove(im.id)}
                className="text-[10px] text-red-700 hover:underline"
              >
                Supprimer
              </button>
            </div>
          </li>
        ))}
      </ul>
      {images.length === 0 && (
        <p className="mt-3 text-xs font-medium text-slate-600">Aucune photo encore — utilisez le bouton ci-dessus.</p>
      )}
    </div>
  )
}
