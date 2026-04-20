export type PageResponse<T> = {
  content: T[]
  totalElements: number
  totalPages: number
  page: number
  size: number
}

export type ProductSummary = {
  id: number
  sku: string
  name: string
  slug: string
  price: string
  compareAtPrice?: string | null
  stockQuantity: number
  inStock: boolean
  primaryImageUrl?: string | null
  brandName?: string | null
  categoryName?: string | null
  averageRating: number
  reviewCount: number
}

export type ProductImage = {
  id: number
  url: string
  sortOrder: number
  primary: boolean
}

export type Review = {
  id: number
  rating: number
  title?: string | null
  comment?: string | null
  authorName: string
  createdAt: string
}

export type ProductDetail = {
  id: number
  sku: string
  name: string
  slug: string
  description?: string | null
  price: string | number
  compareAtPrice?: string | number | null
  stockQuantity: number
  lowStockThreshold: number
  active: boolean
  featured: boolean
  createdAt: string
  brandName?: string | null
  brandSlug?: string | null
  categoryName?: string | null
  categorySlug?: string | null
  brandId?: number | null
  categoryId?: number | null
  images: ProductImage[]
  averageRating: number
  reviewCount: number
  reviews: Review[]
}

export type Banner = {
  id: number
  title?: string | null
  subtitle?: string | null
  imageUrl: string
  linkUrl?: string | null
  sortOrder: number
  placement: string
}

export type Category = {
  id: number
  name: string
  slug: string
  description?: string | null
  imageUrl?: string | null
  parentId?: number | null
}
export type Brand = { id: number; name: string; slug: string; logoUrl?: string | null }

export type CartItem = {
  id: number
  productId: number
  productName: string
  productSlug: string
  imageUrl?: string | null
  quantity: number
  unitPrice: string
  lineTotal: string
}

export type Cart = { items: CartItem[]; subtotal: string; itemCount: number }

export type TokenResponse = {
  accessToken: string
  tokenType: string
  expiresInSeconds: number
  roles: string[]
}

export type DeliveryModeDto = { code: string; label: string; basePrice: string; sortOrder: number }
export type ShippingZoneDto = { code: string; label: string; surcharge: string }

export type AdminOrderSummary = {
  id: number
  orderNumber: string
  status: string
  grandTotal: string | number
  createdAt: string
  deliveryStatus?: string | null
}

export type AdminOrderLine = {
  productId?: number | null
  productName: string
  quantity: number
  unitPrice: string | number
  lineTotal: string | number
}

export type AdminShippingAddress = {
  label?: string | null
  line1: string
  line2?: string | null
  city: string
  postalCode?: string | null
  country: string
  phone?: string | null
}

export type AdminOrderDetail = {
  id: number
  orderNumber: string
  status: string
  subtotal: string | number
  shippingCost: string | number
  discountTotal: string | number
  taxTotal: string | number
  grandTotal: string | number
  deliveryModeCode?: string | null
  paymentMethod?: string | null
  paymentStatus?: string | null
  shippingAddress?: AdminShippingAddress | null
  promoCode?: string | null
  createdAt: string
  updatedAt?: string | null
  deliveryStatus?: string | null
  trackingNumber?: string | null
  carrier?: string | null
  lines: AdminOrderLine[]
}

export const ORDER_STATUSES = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const
export const DELIVERY_STATUSES = ['PREPARING', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED'] as const

export type StockAlertStatus = 'OUT_OF_STOCK' | 'LOW_STOCK'

export type StockAlert = {
  productId: number
  sku: string
  name: string
  categoryName?: string | null
  stockQuantity: number
  lowStockThreshold: number
  status: StockAlertStatus
}

export type StockMovement = {
  id: number
  productId: number
  productName: string
  productSku: string
  delta: number
  reason: string
  note?: string | null
  stockAfter: number
  performedByEmail?: string | null
  createdAt: string
}

export const STOCK_REASONS = [
  { code: 'RESTOCK', label: 'Réception fournisseur (entrée)' },
  { code: 'RETURN', label: 'Retour client (entrée)' },
  { code: 'ADJUST', label: 'Ajustement d’inventaire' },
  { code: 'LOSS', label: 'Casse ou perte (sortie)' },
  { code: 'WITHDRAW', label: 'Retrait manuel (sortie)' },
] as const

export type AdminDashboard = {
  ordersTotal: number
  productsTotal: number
  activeProductsTotal: number
  clientsTotal: number
  lowStockCount: number
  outOfStockCount: number
  revenuePaid: string | number
  ordersByStatus: Record<string, number>
  deliveriesByStatus: Record<string, number>
}
