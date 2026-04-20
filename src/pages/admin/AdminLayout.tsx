import { NavLink, Outlet } from 'react-router-dom'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-amber-100 text-amber-950' : 'text-slate-700 hover:bg-stone-100'
  }`

export function AdminLayout() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:px-8">
      <aside className="shrink-0 lg:w-56">
        <p className="font-display text-lg font-semibold text-slate-900">Gestion boutique</p>
        <p className="mt-1 text-xs text-slate-500">Californiashopping — Côte d’Ivoire</p>
        <nav className="mt-6 flex flex-row flex-wrap gap-1 lg:flex-col lg:gap-0.5">
          <NavLink to="/admin" end className={linkClass}>
            Tableau de bord
          </NavLink>
          <NavLink to="/admin/produits" className={linkClass}>
            Articles (publication)
          </NavLink>
          <NavLink to="/admin/approvisionnement" className={linkClass}>
            Approvisionnement
          </NavLink>
          <NavLink to="/admin/categories" className={linkClass}>
            Rayons
          </NavLink>
          <NavLink to="/admin/marques" className={linkClass}>
            Marques
          </NavLink>
          <NavLink to="/admin/commandes" className={linkClass}>
            Commandes & livraisons
          </NavLink>
        </nav>
        <NavLink
          to="/"
          className="mt-6 inline-block text-xs font-medium text-amber-800 hover:text-amber-900"
        >
          ← Retour sur la vitrine
        </NavLink>
      </aside>
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  )
}
