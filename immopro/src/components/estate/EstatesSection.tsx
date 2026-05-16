'use client'
// src/components/estate/EstatesSection.tsx
import { useState, useEffect, useCallback } from 'react'
import { SlidersHorizontal, ChevronDown, MapPin, X, ArrowUpDown } from 'lucide-react'
import EstateCard from './EstateCard'
import { cn, formatPrice } from '@/lib/utils'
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

const SORT_OPTIONS = [
  { value: 'newest', labelFr: 'Plus récents' },
  { value: 'oldest', labelFr: 'Plus anciens' },
  { value: 'price_asc', labelFr: 'Prix ↑' },
  { value: 'price_desc', labelFr: 'Prix ↓' },
]

export default function EstatesSection({ categories }: EstatesSectionProps) {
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

  // Listen for hero search
  useEffect(() => {
    const handler = (e: CustomEvent) => {
      setSearch(e.detail.search)
      setPage(1)
    }
    window.addEventListener('estate-search', handler as EventListener)
    return () => window.removeEventListener('estate-search', handler as EventListener)
  }, [])

  // Reset page on filter change
  useEffect(() => { setPage(1) }, [activeCategory, transactionType, search, sortBy, minPrice, maxPrice, city])

  const allCategories = [
    { id: 'all', nameFr: 'Explorer tout', nameAr: 'الكل', nameEn: 'All', slug: 'all', icon: '🏠' },
    ...categories,
  ]

  const hasMore = estates.length < total

  return (
    <div id="estates-section" className="py-16 bg-white">
      <div className="container-main">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="section-title">Nos biens disponibles</h2>
            {!loading && (
              <p className="text-neutral-500 mt-1">
                <span className="font-semibold text-brand-600">{total}</span> biens trouvés
              </p>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn('btn-secondary gap-2', showFilters && 'bg-brand-50 border-brand-300 text-brand-700')}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">Filtres</span>
          </button>
        </div>

        {/* Category Tabs */}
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

        {/* Transaction Type Sub-tabs */}
        <div className="flex gap-1 mb-6 bg-neutral-100 rounded-lg p-1 w-fit">
          {(['ALL', 'RENT', 'SALE'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setTransactionType(type)}
              className={cn(
                'px-5 py-1.5 rounded-md text-sm font-medium transition-all duration-200',
                transactionType === type
                  ? 'bg-white text-brand-700 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
              )}
            >
              {type === 'ALL' ? 'Tous' : type === 'RENT' ? 'À louer' : 'À vendre'}
            </button>
          ))}
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="mb-6 p-5 bg-neutral-50 rounded-xl border border-neutral-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-medium text-neutral-500 mb-1.5 block">Recherche</label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Quartier, ville..."
                className="input-field"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-neutral-500 mb-1.5 block">Ville</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Alger, Oran..."
                  className="input-field pl-9"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-neutral-500 mb-1.5 block">Fourchette de prix (DA)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min"
                  className="input-field w-1/2"
                />
                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Max"
                  className="input-field w-1/2"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-neutral-500 mb-1.5 block">Trier par</label>
              <div className="relative">
                <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as FilterState['sortBy'])}
                  className="input-field pl-9 appearance-none"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.labelFr}</option>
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
                Réinitialiser les filtres
              </button>
            )}
          </div>
        )}

        {/* Estate Grid */}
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
            <p className="text-neutral-500 text-lg">Aucun bien trouvé avec ces critères.</p>
            <p className="text-neutral-400 text-sm mt-1">Essayez de modifier vos filtres.</p>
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

            {/* Load More */}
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
                      Chargement...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <ChevronDown className="w-4 h-4" />
                      Voir plus ({total - estates.length} restants)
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
