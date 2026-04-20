import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'
import { CatalogImage } from '../components/media/CatalogImage'
import { ProductCard } from '../components/product/ProductCard'
import type { Banner, Category, ProductSummary } from '../types/api'

export function HomePage() {
  const [hero, setHero] = useState<Banner[]>([])
  const [featured, setFeatured] = useState<ProductSummary[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    api.get<Banner[]>('/catalog/banners?placement=HOME_HERO').then((r) => setHero(r.data))
    api.get<ProductSummary[]>('/catalog/products/featured?limit=6').then((r) => setFeatured(r.data))
    api.get<Category[]>('/catalog/categories').then((r) => setCategories(r.data))
  }, [])

  const mainBanner = hero[0]

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white">
        <div className="absolute inset-0 opacity-40">
          {mainBanner && (
            <CatalogImage
              src={mainBanner.imageUrl}
              alt=""
              className="h-full w-full object-cover mix-blend-overlay"
              loading="eager"
            />
          )}
        </div>
        <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-20 sm:px-6 lg:flex-row lg:items-end lg:px-8 lg:py-28">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/90">Nouvelle saison</p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-tight sm:text-5xl">
              {mainBanner?.title ?? 'L’élégance au service du quotidien'}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-200/90">
              {mainBanner?.subtitle ??
                'Produits sélectionnés, finitions soignées et parcours d’achat fluide — du premier clic à la livraison.'}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/catalogue"
                className="rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-300"
              >
                Découvrir le catalogue
              </Link>
              <Link
                to="/contact"
                className="rounded-full border border-white/25 px-6 py-3 text-sm font-medium text-white hover:bg-white/10"
              >
                Parler à un conseiller
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-900">Catégories</h2>
            <p className="mt-1 text-sm text-slate-600">Parcourez nos univers</p>
          </div>
          <Link to="/catalogue" className="text-sm font-medium text-amber-700 hover:text-amber-800">
            Tout voir →
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c.id}
              to={`/catalogue?categoryId=${c.id}`}
              className="group relative overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
            >
              {c.imageUrl && (
                <CatalogImage
                  src={c.imageUrl}
                  alt=""
                  className="h-40 w-full object-cover transition duration-500 group-hover:scale-105"
                />
              )}
              <div className="p-4">
                <p className="font-display text-lg font-semibold text-slate-900">{c.name}</p>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">{c.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-stone-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold text-slate-900">Sélection du moment</h2>
              <p className="mt-1 text-sm text-slate-600">Produits mis en avant par nos équipes</p>
            </div>
            <Link to="/catalogue?sort=popular" className="text-sm font-medium text-amber-700 hover:text-amber-800">
              Les plus populaires →
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center font-display text-2xl font-semibold text-slate-900">Ils nous font confiance</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              q: 'Une expérience fluide de bout en bout. La livraison était impeccable.',
              a: 'Mariama S.',
              r: 'Achat mode',
            },
            {
              q: 'Qualité au rendez-vous et SAV réactif. Je recommande vivement.',
              a: 'Thomas L.',
              r: 'High-tech',
            },
            {
              q: 'Interface très soignée, on sent le niveau premium dès la page d’accueil.',
              a: 'Aminata K.',
              r: 'Décoration',
            },
          ].map((t) => (
            <figure
              key={t.a}
              className="rounded-2xl border border-stone-200 bg-stone-50/80 p-6 shadow-sm"
            >
              <blockquote className="text-sm leading-relaxed text-slate-700">“{t.q}”</blockquote>
              <figcaption className="mt-4 text-xs font-semibold text-slate-900">{t.a}</figcaption>
              <p className="text-[11px] text-slate-500">{t.r}</p>
            </figure>
          ))}
        </div>
      </section>
    </div>
  )
}
