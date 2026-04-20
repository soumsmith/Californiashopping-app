import { Link } from 'react-router-dom'
import { SHOP_WHATSAPP_LABEL, whatsappUrl } from '../../lib/shopContact'

export function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <p className="font-display text-2xl font-semibold text-slate-900">Californiashopping</p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
            Trépieds, éclairages, micros, stockage et accessoires pour créateurs de contenu. Sélection vérifiée,
            livraison suivie à Abidjan et en régions, paiement mobile money. Une boutique pensée pour les studios,
            vidéastes et photographes en Côte d’Ivoire.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Sur le site</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-600">
            <li>
              <Link to="/catalogue" className="hover:text-slate-900">
                Nos articles
              </Link>
            </li>
            <li>
              <Link to="/faq" className="hover:text-slate-900">
                FAQ
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-slate-900">
                Contact
              </Link>
            </li>
            <li>
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-emerald-700 hover:text-emerald-800"
              >
                WhatsApp {SHOP_WHATSAPP_LABEL}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Infos juridiques</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-600">
            <li>
              <Link to="/mentions-legales" className="hover:text-slate-900">
                Conditions générales
              </Link>
            </li>
            <li>
              <Link to="/confidentialite" className="hover:text-slate-900">
                Politique de confidentialité
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-100 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Californiashopping — matériel pour créateurs · Côte d’Ivoire.
      </div>
    </footer>
  )
}
