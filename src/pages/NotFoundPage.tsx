import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="font-display text-4xl font-semibold text-slate-900">404</h1>
      <p className="mt-4 text-sm text-slate-600">Page introuvable.</p>
      <Link to="/" className="mt-6 inline-block text-sm font-medium text-amber-700 hover:text-amber-800">
        Retour à l’accueil
      </Link>
    </div>
  )
}
