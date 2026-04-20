import { useState } from 'react'
import { resolveMediaUrl } from '../../lib/resolveMediaUrl'

const PLACEHOLDER = '/placeholder-product.svg'

type Props = {
  src: string | null | undefined
  alt: string
  className?: string
  loading?: 'lazy' | 'eager'
}

/**
 * Image catalogue avec repli local si le CDN externe échoue (réseau, blocage, URL obsolète).
 */
export function CatalogImage({ src, alt, className, loading = 'lazy' }: Props) {
  const [broken, setBroken] = useState(false)

  if (!src || broken) {
    return <img src={PLACEHOLDER} alt={alt} className={className} loading={loading} decoding="async" />
  }

  return (
    <img
      src={resolveMediaUrl(src)}
      alt={alt}
      className={className}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
    />
  )
}
