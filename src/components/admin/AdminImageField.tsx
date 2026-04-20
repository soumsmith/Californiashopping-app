import { useId, useState } from 'react'
import { IMAGE_HINTS } from '../../lib/imageUploadHints'
import { apiErrorMessage } from '../../lib/apiError'
import { uploadAdminImage } from '../../lib/uploadAdminImage'

type Props = {
  purpose: 'product' | 'category' | 'brand'
  label?: string
  value: string
  onChange: (url: string) => void
  disabled?: boolean
}

export function AdminImageField({ purpose, label = 'Image', value, onChange, disabled }: Props) {
  const id = useId()
  const [busy, setBusy] = useState(false)
  const [hint, setHint] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const guide = IMAGE_HINTS[purpose]

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || disabled) return
    setErr(null)
    setHint(null)
    setBusy(true)
    try {
      const r = await uploadAdminImage(file, purpose)
      onChange(r.url)
      setHint(r.coherenceHint)
    } catch (e) {
      setErr(apiErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-2">
      <div className="rounded-lg border border-stone-200 bg-amber-50/40 px-3 py-2 text-xs text-amber-950">
        <p className="font-semibold">{guide.title}</p>
        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-amber-900/90">
          {guide.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </div>
      <label className="block text-sm">
        <span className="font-medium text-slate-700">{label} (fichier local)</span>
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          disabled={disabled || busy}
          onChange={onFile}
          className="mt-1 block w-full text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-amber-100 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-amber-900"
        />
      </label>
      {busy && <p className="text-xs text-slate-500">Envoi en cours…</p>}
      {err && <p className="text-xs text-red-600">{err}</p>}
      {hint && <p className="text-xs text-slate-600">{hint}</p>}
      <label className="block text-sm">
        <span className="font-medium text-slate-700">Ou lien (URL) manuel</span>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder="https://… ou /api/media/files/…"
          className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
        />
      </label>
    </div>
  )
}
