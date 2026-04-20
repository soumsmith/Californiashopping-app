/**
 * Contact boutique Californiashopping — numéro WhatsApp (Côte d’Ivoire +225).
 * Chiffres seuls pour les liens wa.me (sans espaces ni +).
 */
export const SHOP_WHATSAPP_E164 = '22502939364' as const

/** Affichage lisible sur le site */
export const SHOP_WHATSAPP_LABEL = '+225 02 93 93 64' as const

const BASE = `https://wa.me/${SHOP_WHATSAPP_E164}`

export function whatsappUrl(prefillMessage?: string): string {
  if (!prefillMessage?.trim()) return BASE
  const q = new URLSearchParams()
  q.set('text', prefillMessage.trim())
  return `${BASE}?${q.toString()}`
}
