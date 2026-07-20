'use client'
// src/components/estate/EstateCard.tsx
import Link from 'next/link'
import Image from 'next/image'
import { MapPin, Maximize2, BedDouble, Star, Home } from 'lucide-react'
import { formatPrice, cn } from '@/lib/utils'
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

  const getCategoryName = (): string => {
    const suffix = locale.charAt(0).toUpperCase() + locale.slice(1)
    return (estate.category as any)['name' + suffix] || estate.category.nameFr
  }

  const primaryImage = estate.images.find((img) => img.isPrimary) || estate.images[0]
  const isRent = estate.transaction === 'RENT'

  return (
    <Link href={`/estate/${estate.slug}`} className="block group">
      <div className="card overflow-hidden h-full flex flex-col hover:-translate-y-0.5 transition-transform duration-200">
        {/* Image */}
        <div className="estate-image-wrapper relative aspect-[4/3] bg-neutral-100">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={getField('title')}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-neutral-100">
              <Home className="w-12 h-12 text-neutral-300" />
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
            {estate.featured && (
              <span className="badge bg-gold-500 text-white border-0 gap-1">
                <Star className="w-2.5 h-2.5 fill-current" />
                {t('featured')}
              </span>
            )}
            <span
              className={cn(
                'badge font-medium text-white border-0',
                isRent ? 'bg-brand-600' : 'bg-brand-800'
              )}
            >
              {isRent ? t('forRent') : t('forSale')}
            </span>
          </div>

          <div className="absolute top-3 right-3">
            <span className="w-7 h-7 bg-white/90 rounded-full flex items-center justify-center text-sm shadow-sm">
              {estate.category.icon || '🏠'}
            </span>
          </div>
        </div>

        {/* Card body */}
        <div className="p-4 flex flex-col flex-1">
          {/* Location */}
          <div className="flex items-center gap-1 text-neutral-500 text-xs mb-1">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">
              {estate.district ? `${estate.district}, ` : ''}{estate.city}
            </span>
          </div>

          {/* Title */}
          <h3 className="font-semibold text-neutral-900 text-sm leading-snug mb-2 line-clamp-2 group-hover:text-brand-700 transition-colors">
            {getField('title')}
          </h3>

          {/* Price */}
          <p className="font-display text-lg font-bold text-brand-700 mb-2">
            {formatPrice(estate.price, null, locale)}
            {isRent && estate.price != null && (estate.price as number) > 0 && (
              <span className="text-neutral-400 text-xs font-normal font-sans ml-1">/{t('month')}</span>
            )}
          </p>

          {/* Stats */}
          {!compact && (estate.rooms || estate.surface) && (
            <div className="flex items-center gap-3 text-xs text-neutral-500 mb-3">
              {estate.surface && (
                <span className="flex items-center gap-1">
                  <Maximize2 className="w-3 h-3" />
                  {estate.surface} m²
                </span>
              )}
              {estate.bedrooms && (
                <span className="flex items-center gap-1">
                  <BedDouble className="w-3 h-3" />
                  {estate.bedrooms} {t('bedroomsShort')}
                </span>
              )}
              {estate.rooms && !estate.bedrooms && (
                <span className="flex items-center gap-1">
                  <Home className="w-3 h-3" />
                  {estate.rooms} {t('roomsShort')}
                </span>
              )}
            </div>
          )}

          {/* CTA */}
          <span className="mt-auto text-xs text-brand-600 font-medium group-hover:text-brand-700 transition-colors">
            Voir le bien →
          </span>
        </div>
      </div>
    </Link>
  )
}
