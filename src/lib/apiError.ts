import axios from 'axios'

export function apiErrorMessage(e: unknown): string {
  if (axios.isAxiosError(e)) {
    const d = e.response?.data
    if (typeof d === 'string') return d
    if (d && typeof d === 'object') {
      const o = d as Record<string, unknown>
      if (typeof o.message === 'string') return o.message
      if (typeof o.detail === 'string') return o.detail
      if (typeof o.title === 'string') return o.title
    }
    return e.message || `Erreur ${e.response?.status ?? ''}`.trim()
  }
  return e instanceof Error ? e.message : 'Erreur inconnue'
}
