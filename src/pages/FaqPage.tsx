const faq = [
  {
    q: 'Quels sont les délais de livraison ?',
    a: 'La livraison standard est indiquée à la commande. Les modes express et retrait magasin sont proposés selon disponibilité.',
  },
  {
    q: 'Quels moyens de paiement acceptez-vous ?',
    a: 'L’architecture prévoit carte bancaire, mobile money, Wave, Orange Money et MTN Money. Les intégrations PSP se branchent sur le module paiement backend.',
  },
  {
    q: 'Puis-je suivre ma commande ?',
    a: 'Oui, depuis votre espace client : statut de commande et statut de livraison sont affichés lorsqu’un numéro de suivi est renseigné.',
  },
]

export function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold text-slate-900">FAQ</h1>
      <dl className="mt-10 space-y-8">
        {faq.map((item) => (
          <div key={item.q}>
            <dt className="text-sm font-semibold text-slate-900">{item.q}</dt>
            <dd className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
