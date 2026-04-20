export function CguPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold text-slate-900">Conditions générales de vente</h1>
      <div className="prose prose-sm mt-8 max-w-none text-slate-600">
        <p>
          Texte type à adapter avec votre juriste : commande, prix, paiement, livraison, droit de rétractation,
          garanties, responsabilité, médiation, droit applicable.
        </p>
        <p className="mt-4">
          Ce dépôt est une base technique ; les mentions légales réelles doivent refléter votre société, votre pays
          et vos processus.
        </p>
      </div>
    </div>
  )
}

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold text-slate-900">Politique de confidentialité</h1>
      <div className="prose prose-sm mt-8 max-w-none text-slate-600">
        <p>
          Décrivez ici le traitement des données personnelles, bases légales, durées de conservation, droits RGPD,
          sous-traitants et cookies — à rédiger selon votre conformité réelle.
        </p>
      </div>
    </div>
  )
}
