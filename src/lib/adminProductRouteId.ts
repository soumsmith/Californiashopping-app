/**
 * Identifiant numérique d’article dans l’URL admin (/admin/produits/123).
 * Secours si `useParams().id` est vide (certains cas de routes imbriquées / RR7).
 */
export function resolveAdminProductEditId(
  paramId: string | undefined,
  pathname: string,
  isNew: boolean,
): number | null {
  if (isNew) return null
  const raw = paramId?.trim()
  if (!raw || raw === 'nouveau') return null
  if (/^\d+$/.test(raw)) {
    const n = parseInt(raw, 10)
    return n > 0 ? n : null
  }
  const m = pathname.match(/\/produits\/(\d+)(?:\/|$|\?)/)
  if (m) {
    const n = parseInt(m[1], 10)
    return n > 0 ? n : null
  }
  return null
}
