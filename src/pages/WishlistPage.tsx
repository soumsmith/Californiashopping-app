import { useEffect, useState } from 'react'
import api from '../lib/api'
import { ProductCard } from '../components/product/ProductCard'
import type { ProductSummary } from '../types/api'

export function WishlistPage() {
  const [items, setItems] = useState<ProductSummary[]>([])

  useEffect(() => {
    api.get<ProductSummary[]>('/client/wishlist').then((r) => setItems(r.data))
  }, [])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold text-slate-900">Favoris</h1>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.length === 0 && <p className="text-sm text-slate-600">Aucun favori pour le moment.</p>}
        {items.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </div>
    </div>
  )
}
