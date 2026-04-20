import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useEffect, useState } from 'react'
import api from '../../lib/api'
import { SHOP_WHATSAPP_LABEL, whatsappUrl } from '../../lib/shopContact'
import type { Cart } from '../../types/api'

const navCls = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-medium transition ${isActive ? 'text-amber-600' : 'text-slate-600 hover:text-slate-900'}`

export function Header() {
  const { token, logout, isAdmin, isClient } = useAuth()
  const [cart, setCart] = useState<Cart | null>(null)

  useEffect(() => {
    if (!token || !isClient) {
      setCart(null)
      return
    }
    api
      .get<Cart>('/client/cart')
      .then((r) => setCart(r.data))
      .catch(() => setCart(null))
  }, [token, isClient])

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <span className="font-display text-xl font-semibold tracking-tight text-slate-900">
            Californiashopping
          </span>
          <span className="hidden rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-800 sm:inline">
            Studio · Photo · Vidéo
          </span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <NavLink to="/catalogue" className={navCls}>
            La boutique
          </NavLink>
          <NavLink to="/contact" className={navCls}>
            Contact
          </NavLink>
          <NavLink to="/faq" className={navCls}>
            FAQ
          </NavLink>
          <a
            href={whatsappUrl('Bonjour Californiashopping, j’aimerais un renseignement.')}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
          >
            WhatsApp
          </a>
          {isAdmin && (
            <NavLink to="/admin" className={navCls}>
              Espace gérant
            </NavLink>
          )}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[#20bd5a] sm:inline-flex"
            title={SHOP_WHATSAPP_LABEL}
          >
            <span className="sr-only">Ouvrir WhatsApp — {SHOP_WHATSAPP_LABEL}</span>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-4 w-4" aria-hidden fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.172.198-.297.298-.495.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.883 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            Chat
          </a>
          {isClient && (
            <Link
              to="/panier"
              className="relative rounded-full border border-stone-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-amber-300 hover:text-slate-900"
            >
              Panier
              {cart && cart.itemCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                  {cart.itemCount}
                </span>
              )}
            </Link>
          )}
          {token ? (
            <>
              {isClient && (
                <Link
                  to="/compte"
                  className="hidden rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-800 sm:inline-block"
                >
                  Mon compte
                </Link>
              )}
              <button
                type="button"
                onClick={logout}
                className="text-sm font-medium text-slate-500 hover:text-slate-800"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link to="/connexion" className="text-sm font-medium text-slate-600 hover:text-slate-900">
                Connexion
              </Link>
              <Link
                to="/inscription"
                className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-800"
              >
                Créer un compte
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
