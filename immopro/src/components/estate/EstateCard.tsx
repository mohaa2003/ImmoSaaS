'use client'
// src/components/estate/EstateCard.tsx
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { MapPin, Maximize2, BedDouble, Star, Home } from 'lucide-react'
import { formatPrice, cn } from '@/lib/utils'
import type { EstateCard as EstateCardType } from '@/types'

interface EstateCardProps {
  estate: EstateCardType
  compact?: boolean
}

const STATUS_COLORS: Record<string, string> = {
  AVAILABLE: 'badge-green',
  RENTED: 'badge-gray',
  SOLD: 'badge-red',
  RESERVED: 'badge-gold',
}

const STATUS_LABELS: Record<string, string> = {
  AVAILABLE: 'Disponible',
  RENTED: 'Loué',
  SOLD: 'Vendu',
  RESERVED: 'Réservé',
}

export default function EstateCard({ estate, compact = false }: EstateCardProps) {
  const [locale, setLocale] = useState('fr')
  useEffect(() => {
    const match = document.cookie.match(/(?:^|; )locale=([^;]*)/)
    if (match) setLocale(decodeURIComponent(match[1]))
  }, [])
  const t = (field: string): string => {
    const suffix = locale.charAt(0).toUpperCase() + locale.slice(1)
    return (estate as any)[field + suffix] || (estate as any)[field + 'Fr'] || ''
  }
  const primaryImage = estate.images.find((img) => img.isPrimary) || estate.images[0]
  const isRent = estate.transactionType === 'RENT'

  return (
    <Link href={`/estate/${estate.slug}`} className="block group">
      <div className="card overflow-hidden h-full flex flex-col hover:-translate-y-0.5 transition-transform duration-200">
        {/* Image */}
        <div className="estate-image-wrapper relative h-52 bg-neutral-100">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={t('title')}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-neutral-100">
              <Home className="w-12 h-12 text-neutral-300" />
            </div>
          )}

          {/* Overlays */}
          <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
            {estate.isFeatured && (
              <span className="badge bg-gold-500 text-white border-0 gap-1">
                <Star className="w-2.5 h-2.5 fill-current" />
                Vedette
              </span>
            )}
            <span
              className={cn(
                'badge font-medium text-white border-0',
                isRent ? 'bg-brand-600' : 'bg-brand-800'
              )}
            >
              {isRent ? 'À louer' : 'À vendre'}
            </span>
          </div>

          <div className="absolute top-3 right-3">
            <span className={cn('badge', STATUS_COLORS[estate.status] || 'badge-gray')}>
              {STATUS_LABELS[estate.status] || estate.status}
            </span>
          </div>

          {/* Category icon */}
          <div className="absolute bottom-3 right-3">
            <span className="w-7 h-7 bg-white/90 rounded-full flex items-center justify-center text-sm shadow-sm">
              {estate.category.icon || '🏠'}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1">
          <div className="mb-2">
            <span className="text-xs font-medium text-brand-600 uppercase tracking-wide">
              {estate.category.nameFr}
            </span>
            <h3 className="font-semibold text-neutral-900 mt-0.5 line-clamp-2 group-hover:text-brand-700 transition-colors">
              {t('title')}
            </h3>
          </div>

          <div className="flex items-center gap-1 text-neutral-500 text-sm mb-3">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">
              {estate.district ? `${estate.district}, ` : ''}{estate.city}
            </span>
          </div>

          {/* Property details */}
          {!compact && (
            <div className="flex items-center gap-4 text-sm text-neutral-500 mb-4">
              {estate.surface && (
                <span className="flex items-center gap-1">
                  <Maximize2 className="w-3.5 h-3.5" />
                  {estate.surface} m²
                </span>
              )}
              {estate.bedrooms && (
                <span className="flex items-center gap-1">
                  <BedDouble className="w-3.5 h-3.5" />
                  {estate.bedrooms} ch.
                </span>
              )}
              {estate.rooms && !estate.bedrooms && (
                <span className="flex items-center gap-1">
                  <Home className="w-3.5 h-3.5" />
                  {estate.rooms} pièces
                </span>
              )}
            </div>
          )}

          {/* Price */}
          <div className="mt-auto flex items-end justify-between">
            <div>
              <span className="font-display text-xl font-bold text-brand-700">
                {formatPrice(estate.price)}
              </span>
              {isRent && (
                <span className="text-neutral-400 text-sm ml-1">/mois</span>
              )}
            </div>
            <span className="text-xs text-neutral-400">
              {new Date(estate.createdAt).toLocaleDateString('fr-DZ', { 
                month: 'short', day: 'numeric' 
              })}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
