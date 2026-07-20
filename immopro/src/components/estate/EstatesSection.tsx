'use client'
// src/components/estate/EstatesSection.tsx
import { useState, useEffect, useCallback } from 'react'
import { SlidersHorizontal, ChevronDown, MapPin, X, ArrowUpDown } from 'lucide-react'
import EstateCard from './EstateCard'
import { cn, formatPrice } from '@/lib/utils'
import { useTranslations } from 'next-intl'
import type { EstateCard as EstateCardType, FilterState } from '@/types'

interface Category {
  id: string
  nameFr: string
  nameAr: string
  nameEn: string
  slug: string
  icon?: string | null
}

interface EstatesSectionProps {
  categories: Category[]
}

const ITEMS_PER_PAGE = 10

export default function EstatesSection({ categories }: EstatesSectionProps) {
  const t = useTranslations('estates')
  const tf = useTranslations('filters')
  const te = useTranslations('estate')
  const [activeCategory, setActiveCategory] = useState('all')
  const [transactionType, setTransactionType] = useState<'ALL' | 'RENT' | 'SALE'>('ALL')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<FilterState['sortBy']>('newest')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [city, setCity] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [page, setPage] = useState(1)
  const [estates, setEstates] = useState<EstateCardType[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  const SORT_OPTIONS = [
    { value: 'newest', label: tf('newest') },
    { value: 'oldest', label: tf('oldest') },
    { value: 'price_asc', label: tf('priceAsc') },
    { value: 'price_desc', label: tf('priceDesc') },
  ]

  const fetchEstates = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: ITEMS_PER_PAGE.toString(),
        ...(activeCategory !== 'all' && { categorySlug: activeCategory }),
        ...(transactionType !== 'ALL' && { transactionType }),
        ...(search && { search }),
        ...(sortBy && { sortBy }),
        ...(minPrice && { minPrice }),
        ...(maxPrice && { maxPrice }),
        ...(city && { city }),
      })
      const res = await fetch(`/api/estates?${params}`)
      const data = await res.json()
      if (page === 1) {
        setEstates(data.estates)
      } else {
        setEstates((prev) => [...prev, ...data.estates])
      }
      setTotal(data.meta.total)
    } catch {
      // error
    } finally {
      setLoading(false)
    }
  }, [page, activeCategory, transactionType, search, sortBy, minPrice, maxPrice, city])

  useEffect(() => { fetchEstates() }, [fetchEstates])

  useEffect(() => {
    const handler = (e: CustomEvent) => {
      setSearch(e.detail.search)
      setPage(1)
    }
    window.addEventListener('estate-search', handler as EventListener)
    return () => window.removeEventListener('estate-search', handler as EventListener)
  }, [])

  useEffect(() => { setPage(1) }, [activeCategory, transactionType, search, sortBy, minPrice, maxPrice, city])

  const allCategories = [
    { id: 'all', nameFr: 'Explorer tout', nameAr: 'الكل', nameEn: 'All', slug: 'all', icon: '🏠' },
    ...categories,
  ]

  const hasMore = estates.length < total

  return (
    <div id="estates-section" className="py-16 bg-white">
      <div className="container-main">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="section-title">{t('title')}</h2>
            {!loading && (
              <p className="text-neutral-500 mt-1">
                <span className="font-semibold text-brand-600">{total}</span> {t('found')}
              </p>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn('btn-secondary gap-2', showFilters && 'bg-brand-50 border-brand-300 text-brand-700')}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">{tf('title')}</span>
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
          {allCategories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => setActiveCategory(cat.slug)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 border',
                activeCategory === cat.slug
                  ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                  : 'bg-white text-neutral-600 border-neutral-200 hover:border-brand-300 hover:text-brand-600'
              )}
            >
              {cat.icon && <span>{cat.icon}</span>}
              {cat.nameFr}
            </button>
          ))}
        </div>

        <div className="flex gap-1 mb-6 bg-neutral-100 rounded-lg p-1 w-fit">
          {([
            { key: 'ALL', label: tf('all') },
            { key: 'RENT', label: tf('rent') },
            { key: 'SALE', label: tf('sale') },
          ] as const).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTransactionType(key)}
              className={cn(
                'px-5 py-1.5 rounded-md text-sm font-medium transition-all duration-200',
                transactionType === key
                  ? 'bg-white text-brand-700 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {showFilters && (
          <div className="mb-6 p-5 bg-neutral-50 rounded-xl border border-neutral-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-medium text-neutral-500 mb-1.5 block">{tf('search')}</label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tf('searchPlaceholder')}
                className="input-field"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-neutral-500 mb-1.5 block">{tf('city')}</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder={tf('cityPlaceholder')}
                  className="input-field pl-9"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-neutral-500 mb-1.5 block">{tf('priceRange')}</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder={tf('min')}
                  className="input-field w-1/2"
                />
                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder={tf('max')}
                  className="input-field w-1/2"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-neutral-500 mb-1.5 block">{tf('sortBy')}</label>
              <div className="relative">
                <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as FilterState['sortBy'])}
                  className="input-field pl-9 appearance-none"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>
            {(search || city || minPrice || maxPrice) && (
              <button
                onClick={() => { setSearch(''); setCity(''); setMinPrice(''); setMaxPrice('') }}
                className="sm:col-span-2 lg:col-span-4 flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700"
              >
                <X className="w-3.5 h-3.5" />
                {tf('reset')}
              </button>
            )}
          </div>
        )}

        {loading && page === 1 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="h-52 skeleton" />
                <div className="p-4 space-y-3">
                  <div className="h-4 skeleton w-3/4" />
                  <div className="h-4 skeleton w-1/2" />
                  <div className="h-6 skeleton w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : estates.length === 0 ? (
          <div className="py-20 text-center">
            <div className="text-6xl mb-4">🏠</div>
            <p className="text-neutral-500 text-lg">{t('empty')}</p>
            <p className="text-neutral-400 text-sm mt-1">{t('emptyHint')}</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {estates.map((estate, i) => (
                <div key={estate.id} className="fade-in" style={{ animationDelay: `${(i % 8) * 0.05}s` }}>
                  <EstateCard estate={estate} />
                </div>
              ))}
            </div>

            {hasMore && (
              <div className="text-center mt-10">
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={loading}
                  className="btn-secondary px-8 py-3 text-base"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
                      {t('loading')}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <ChevronDown className="w-4 h-4" />
                      {t('loadMore', { remaining: total - estates.length })}
                    </span>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
