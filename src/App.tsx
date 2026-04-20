import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { useAuth } from './context/AuthContext'
import { AccountPage } from './pages/AccountPage'
import { AdminLayout } from './pages/admin/AdminLayout'
import { AdminBrandsPage } from './pages/admin/AdminBrandsPage'
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage'
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage'
import { AdminOrderDetailPage } from './pages/admin/AdminOrderDetailPage'
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage'
import { AdminProductFormPage } from './pages/admin/AdminProductFormPage'
import { AdminProductsPage } from './pages/admin/AdminProductsPage'
import { AdminStockPage } from './pages/admin/AdminStockPage'
import { CartPage } from './pages/CartPage'
import { CatalogPage } from './pages/CatalogPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { ContactPage } from './pages/ContactPage'
import { CguPage, PrivacyPage } from './pages/LegalPage'
import { FaqPage } from './pages/FaqPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { OrderDetailPage } from './pages/OrderDetailPage'
import { OrdersPage } from './pages/OrdersPage'
import { ProductPage } from './pages/ProductPage'
import { RegisterPage } from './pages/RegisterPage'
import { WishlistPage } from './pages/WishlistPage'
import type { ReactElement } from 'react'

function RequireClient({ children }: { children: ReactElement }) {
  const { token, isClient } = useAuth()
  if (!token) return <Navigate to="/connexion" replace />
  if (!isClient) return <Navigate to="/" replace />
  return children
}

function RequireAdmin({ children }: { children: ReactElement }) {
  const { token, isAdmin } = useAuth()
  if (!token) return <Navigate to="/connexion" replace />
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="catalogue" element={<CatalogPage />} />
        <Route path="produit/:slugOrId" element={<ProductPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="mentions-legales" element={<CguPage />} />
        <Route path="confidentialite" element={<PrivacyPage />} />
        <Route path="connexion" element={<LoginPage />} />
        <Route path="inscription" element={<RegisterPage />} />
        <Route path="mot-de-passe-oublie" element={<ForgotPasswordPage />} />

        <Route
          path="panier"
          element={
            <RequireClient>
              <CartPage />
            </RequireClient>
          }
        />
        <Route
          path="commande"
          element={
            <RequireClient>
              <CheckoutPage />
            </RequireClient>
          }
        />
        <Route
          path="compte"
          element={
            <RequireClient>
              <AccountPage />
            </RequireClient>
          }
        />
        <Route
          path="compte/commandes"
          element={
            <RequireClient>
              <OrdersPage />
            </RequireClient>
          }
        />
        <Route
          path="compte/commandes/:id"
          element={
            <RequireClient>
              <OrderDetailPage />
            </RequireClient>
          }
        />
        <Route
          path="favoris"
          element={
            <RequireClient>
              <WishlistPage />
            </RequireClient>
          }
        />

        <Route
          path="admin"
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="produits" element={<AdminProductsPage />} />
          {/* Une seule route : `id` vaut « nouveau » ou l’identifiant numérique (évite useParams().id vide). */}
          <Route path="produits/:id" element={<AdminProductFormPage />} />
          <Route path="approvisionnement" element={<AdminStockPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="marques" element={<AdminBrandsPage />} />
          <Route path="commandes" element={<AdminOrdersPage />} />
          <Route path="commandes/:id" element={<AdminOrderDetailPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
