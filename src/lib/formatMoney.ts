/** FCFA = franc CFA (BCEAO), code ISO XOF — pas de subdivisions en usage courant. */
export function formatFcfa(value: string | number | null | undefined): string {
  const n = Number(value)
  if (Number.isNaN(n)) return '—'
  return new Intl.NumberFormat('fr-CI', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n)
}
