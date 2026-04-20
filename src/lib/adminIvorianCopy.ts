/**
 * Formulations et libellés pour le back-office Californiashopping (français d’usage local,
 * ton proche du terrain — sans jargon technique inutile).
 */

export const dashboardStatLabels: Record<string, string> = {
  ordersTotal: 'Commandes enregistrées',
  productsTotal: 'Articles au catalogue',
  activeProductsTotal: 'Articles publiés en ligne',
  clientsTotal: 'Clients inscrits',
  lowStockCount: 'Articles en stock faible',
  outOfStockCount: 'Articles en rupture',
  revenuePaid: 'Chiffre d’affaires encaissé (FCFA)',
  orderTotal: 'Commandes enregistrées',
  productTotal: 'Articles au catalogue',
  clientTotal: 'Clients inscrits',
}

export function stockReasonLabel(code: string): string {
  const m: Record<string, string> = {
    RESTOCK: 'Réception fournisseur',
    RETURN: 'Retour client',
    ADJUST: 'Ajustement inventaire',
    LOSS: 'Casse / perte',
    WITHDRAW: 'Retrait manuel',
  }
  return m[code] ?? code
}

export function stockAlertBadge(status: 'OUT_OF_STOCK' | 'LOW_STOCK'): {
  label: string
  className: string
} {
  if (status === 'OUT_OF_STOCK') {
    return {
      label: 'Rupture',
      className: 'inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800',
    }
  }
  return {
    label: 'Stock faible',
    className: 'inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900',
  }
}

export function orderStatusLabel(code: string): string {
  const m: Record<string, string> = {
    PENDING: 'En attente de paiement',
    PAID: 'Payée',
    SHIPPED: 'Expédiée',
    DELIVERED: 'Livrée chez le client',
    CANCELLED: 'Annulée',
  }
  return m[code] ?? code
}

export function deliveryStatusLabel(code: string | null | undefined): string {
  if (!code) return '—'
  const m: Record<string, string> = {
    PREPARING: 'En préparation',
    SHIPPED: 'Prise en charge par le livreur',
    IN_TRANSIT: 'En route (Abidjan / intérieur)',
    DELIVERED: 'Colis remis au client',
  }
  return m[code] ?? code
}

export function paymentStatusLabel(code: string | null | undefined): string {
  if (!code) return '—'
  const m: Record<string, string> = {
    PENDING: 'Paiement en attente',
    AUTHORIZED: 'Autorisé',
    CAPTURED: 'Encaissé',
    FAILED: 'Échec du paiement',
    REFUNDED: 'Remboursé',
  }
  return m[code] ?? code
}

export function paymentMethodLabel(code: string | null | undefined): string {
  if (!code) return '—'
  const m: Record<string, string> = {
    CARD: 'Carte bancaire',
    MOBILE_MONEY: 'Mobile money',
    WAVE: 'Wave',
    ORANGE_MONEY: 'Orange Money',
    MTN_MONEY: 'MTN MoMo',
    MOOV_MONEY: 'Moov Money',
    CASH_ON_DELIVERY: 'Paiement à la livraison',
  }
  return m[code] ?? code.replaceAll('_', ' ')
}

export function deliveryModeLabel(code: string | null | undefined): string {
  if (!code) return '—'
  const m: Record<string, string> = {
    STANDARD: 'Livraison standard',
    EXPRESS: 'Livraison express',
  }
  return m[code] ?? code
}
