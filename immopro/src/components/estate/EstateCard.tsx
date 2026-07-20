'use client'
// src/components/estate/EstateCard.tsx
import Link from 'next/link'
import Image from 'next/image'
import { Home } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { useTranslations, useLocale } from 'next-intl'
import type { EstateCard as EstateCardType } from '@/types'

interface EstateCardProps {
  estate: EstateCardType
  compact?: boolean
}

export default function EstateCard({ estate, compact = false }: EstateCardProps) {
  const t = useTranslations('estate')
  const locale = useLocale()

  const getField = (field: string): string => {
    const suffix = locale.charAt(0).toUpperCase() + locale.slice(1)
    return (estate as any)[field + suffix] || (estate as any)[field + 'Fr'] || ''
  }

  const primaryImage = estate.images.find((img) => img.isPrimary) || estate.images[0]
  const isRent = estate.transaction === 'RENT'

  return (
    <Link href={`/estate/${estate.slug}`} className="group block border border-border bg-surface hover:border-primary/30 transition-colors duration-300">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        {primaryImage ? (
          <Image
            src={primaryImage.url}
            alt={getField('title')}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-tag">
            <Home className="w-12 h-12 text-text-muted" />
          </div>
        )}

        {/* Featured badge */}
        {estate.featured && (
          <span className="absolute top-3 left-3 bg-primary text-white text-[10px] font-sans tracking-[0.15em] uppercase px-2.5 py-1">
            Coup de coeur
          </span>
        )}

        {/* Transaction badge */}
        <span className="absolute top-3 right-3 bg-surface/90 text-primary text-[10px] font-sans tracking-[0.15em] uppercase px-2.5 py-1">
          {isRent ? 'A Louer' : 'A Vendre'}
        </span>
      </div>

      {/* Card body */}
      <div className="p-6">
        {/* Location */}
        <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-text-secondary mb-2">
          {estate.district && <>{estate.district} — </>}{estate.city}
        </p>

        {/* Title */}
        <h3 className="font-heading text-lg font-medium text-text-primary leading-snug mb-2 line-clamp-2">
          {getField('title')}
        </h3>

        {/* Price */}
        <p className="font-heading text-base font-semibold text-primary mb-3">
          {formatPrice(estate.price, null, locale)}
          {isRent && estate.price != null && (estate.price as number) > 0 && (
            <span className="text-text-secondary font-sans text-xs font-normal ml-1">/mois</span>
          )}
        </p>

        {/* Stats */}
        {!compact && (estate.rooms || estate.surface) && (
          <p className="text-xs font-sans text-text-secondary mb-4">
            {estate.rooms && `${estate.rooms} pieces`}
            {estate.rooms && estate.surface && ' \u00B7 '}
            {estate.surface && `${Number(estate.surface)} m\u00B2`}
          </p>
        )}

        {/* CTA */}
        <span className="text-[10px] font-sans tracking-[0.2em] uppercase text-primary group-hover:underline">
          Voir le bien &rarr;
        </span>
      </div>
    </Link>
  )
}
