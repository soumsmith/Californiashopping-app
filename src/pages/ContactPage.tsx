import { SHOP_WHATSAPP_E164, SHOP_WHATSAPP_LABEL, whatsappUrl } from '../lib/shopContact'

export function ContactPage() {
  const wa = whatsappUrl(
    'Bonjour Californiashopping, je vous contacte depuis le site. Mon sujet : ',
  )

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold text-slate-900">Contact</h1>
      <p className="mt-4 text-sm leading-relaxed text-slate-600">
        Pour une réponse rapide (conseils produits, suivi de commande, livraison), écrivez-nous sur{' '}
        <strong className="text-slate-800">WhatsApp</strong>. Notre équipe lit les messages régulièrement aux
        heures ouvrées à Abidjan et en régions.
      </p>

      <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-900/80">
          Discussion instantanée
        </p>
        <p className="mt-2 font-mono text-lg font-semibold text-emerald-950">{SHOP_WHATSAPP_LABEL}</p>
        <p className="mt-3 text-sm text-emerald-900/90">
          Cliquez pour ouvrir WhatsApp sur votre téléphone ou votre ordinateur — aucune installation
          supplémentaire si vous avez déjà WhatsApp ou WhatsApp Web.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#20bd5a]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-5 w-5" aria-hidden fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.172.198-.297.298-.495.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.883 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            Ouvrir WhatsApp
          </a>
          <a
            href={`tel:+${SHOP_WHATSAPP_E164}`}
            className="inline-flex items-center rounded-xl border border-emerald-600 bg-white px-5 py-3 text-sm font-semibold text-emerald-900 hover:bg-emerald-100/80"
          >
            Appeler
          </a>
        </div>
        <p className="mt-4 text-xs text-emerald-800/80">
          Pour les commandes en cours, indiquez votre numéro de commande (ex. EC-…) dans votre message WhatsApp.
        </p>
      </div>

      <p className="mt-10 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-slate-600">
        Les échanges avec la boutique passent par <strong>WhatsApp</strong> et l’appel au numéro indiqué pour
        un suivi simple et rapide avec les clients.
      </p>
    </div>
  )
}
