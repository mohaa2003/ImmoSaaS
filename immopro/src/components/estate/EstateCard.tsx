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
    <Link href={`/estate/${estate.slug}`} className="group block border border-neutral-200 bg-white hover:border-brand-400 transition-colors duration-300">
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
          <div className="w-full h-full flex items-center justify-center bg-neutral-100">
            <Home className="w-12 h-12 text-neutral-300" />
          </div>
        )}

        {/* Featured badge */}
        {estate.featured && (
          <span className="absolute top-3 left-3 bg-gold-500 text-white text-[10px] font-sans tracking-[0.15em] uppercase px-2.5 py-1">
            {t('featured')}
          </span>
        )}

        {/* Transaction badge */}
        <span className="absolute top-3 right-3 bg-white/90 text-brand-800 text-[10px] font-sans tracking-[0.15em] uppercase px-2.5 py-1">
          {isRent ? t('forRent') : t('forSale')}
        </span>
      </div>

      {/* Card body */}
      <div className="p-5">
        {/* Location */}
        <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-neutral-500 mb-2">
          {estate.district && <>{estate.district} — </>}{estate.city}
        </p>

        {/* Title */}
        <h3 className="font-display text-lg font-medium text-neutral-900 leading-snug mb-2 line-clamp-2 group-hover:text-brand-700 transition-colors">
          {getField('title')}
        </h3>

        {/* Price */}
        <p className="font-display text-base font-semibold text-brand-700 mb-3">
          {formatPrice(estate.price, null, locale)}
          {isRent && estate.price != null && (estate.price as number) > 0 && (
            <span className="text-neutral-400 font-sans text-xs font-normal ml-1">/mois</span>
          )}
        </p>

        {/* Stats */}
        {!compact && (estate.rooms || estate.surface) && (
          <p className="text-xs font-sans text-neutral-500 mb-4">
            {estate.rooms && `${estate.rooms} ${t('roomsShort')}`}
            {estate.rooms && estate.surface && ' \u00B7 '}
            {estate.surface && `${Number(estate.surface)} m\u00B2`}
          </p>
        )}

        {/* CTA */}
        <span className="text-[10px] font-sans tracking-[0.2em] uppercase text-brand-600 group-hover:text-brand-700 group-hover:underline transition-colors">
          Voir le bien &rarr;
        </span>
      </div>
    </Link>
  )
}
