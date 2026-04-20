import { Link } from 'react-router-dom'
import { CatalogImage } from '../media/CatalogImage'
import { formatFcfa } from '../../lib/formatMoney'
import type { ProductSummary } from '../../types/api'

export function ProductCard({ p }: { p: ProductSummary }) {
  return (
    <Link
      to={`/produit/${p.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-amber-200/80 hover:shadow-lg"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-stone-100">
        {p.primaryImageUrl ? (
          <CatalogImage
            src={p.primaryImageUrl}
            alt=""
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">Aperçu</div>
        )}
        {p.compareAtPrice && Number(p.compareAtPrice) > Number(p.price) && (
          <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            Promo
          </span>
        )}
        {!p.inStock && (
          <span className="absolute bottom-3 left-3 rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] font-semibold text-white">
            Rupture
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-medium uppercase tracking-wider text-amber-700/90">{p.brandName ?? 'Marque'}</p>
        <h3 className="mt-1 font-display text-lg font-semibold leading-snug text-slate-900 group-hover:text-amber-800">
          {p.name}
        </h3>
        <div className="mt-auto flex items-end justify-between pt-3">
          <div>
            <p className="text-base font-semibold text-slate-900">{formatFcfa(p.price)}</p>
            {p.compareAtPrice && Number(p.compareAtPrice) > Number(p.price) && (
              <p className="text-xs text-slate-400 line-through">{formatFcfa(p.compareAtPrice)}</p>
            )}
          </div>
          {p.reviewCount > 0 && (
            <p className="text-xs text-slate-500">
              ★ {p.averageRating.toFixed(1)} <span className="text-slate-400">({p.reviewCount})</span>
            </p>
          )}
        </div>
      </div>
    </Link>
  )
}
