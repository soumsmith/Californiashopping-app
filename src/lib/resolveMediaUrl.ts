/**
 * Les URLs renvoyées par l’API après upload sont relatives (`/api/media/files/...`).
 * En prod avec `VITE_API_BASE_URL=https://hôte/api`, on reconstruit l’URL absolue pour les balises <img>.
 */
/**
 * Normalise les URLs Unsplash/Picsum (paramètres stables) pour limiter les 404 / refus CDN.
 */
function normalizeExternalImageUrl(url: string): string {
  try {
    const u = new URL(url)
    const host = u.hostname.toLowerCase()
    if (host === 'images.unsplash.com' || host.endsWith('.unsplash.com')) {
      if (!u.searchParams.has('auto')) u.searchParams.set('auto', 'format')
      if (!u.searchParams.has('fit')) u.searchParams.set('fit', 'crop')
      if (!u.searchParams.has('w')) u.searchParams.set('w', '900')
      if (!u.searchParams.has('q')) u.searchParams.set('q', '80')
      return u.toString()
    }
    if (host === 'picsum.photos' || host.endsWith('.picsum.photos')) {
      if (!u.pathname.includes('/id/') && u.pathname.startsWith('/seed/')) {
        return u.toString()
      }
      return u.toString()
    }
  } catch {
    /* URL relative ou invalide : laisser tel quel */
  }
  return url
}

/** Chaîne utilisable en `src` (vide si pas d’URL). */
export function resolveMediaUrl(url: string | null | undefined): string {
  if (!url) return ''
  if (/^https?:\/\//i.test(url)) return normalizeExternalImageUrl(url)
  const base = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '')
  if (base && url.startsWith('/api')) {
    const origin = base.endsWith('/api') ? base.slice(0, -4) : base
    return `${origin}${url}`
  }
  return url
}
