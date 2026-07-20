// src/types/index.ts
export type Locale = 'fr' | 'ar' | 'en'

export interface EstateWithRelations {
  id: string
  titleFr: string
  titleAr: string
  titleEn: string
  descriptionFr?: string | null
  descriptionAr?: string | null
  descriptionEn?: string | null
  slug: string
  transaction: 'RENT' | 'SALE'
  status: 'AVAILABLE' | 'RENTED' | 'SOLD' | 'RESERVED' | 'UNAVAILABLE'
  price: number | string | null
  priceUnit?: string | null
  city: string
  district?: string | null
  address?: string | null
  locationUrl?: string | null
  videoUrl?: string | null
  latitude?: number | string | null
  longitude?: number | string | null
  surface?: number | string | null
  rooms?: number | null
  bedrooms?: number | null
  bathrooms?: number | null
  floors?: number | null
  floor?: number | null
  yearBuilt?: number | null
  featured: boolean
  showCommission: boolean
  viewCount: number
  createdAt: Date | string
  updatedAt: Date | string
  category: {
    id: string
    nameFr: string
    nameAr: string
    nameEn: string
    slug: string
    icon?: string | null
  }
  owner?: {
    id: string
    name: string
    phone?: string | null
    whatsapp?: string | null
    email?: string | null
  } | null
  images: Array<{
    id: string
    url: string
    alt?: string | null
    isPrimary: boolean
    order: number
  }>
  properties: Array<{
    id: string
    value: string
    propertyType: {
      nameFr: string
      nameAr: string
      nameEn: string
      unit?: string | null
    }
  }>
  equipments: Array<{
    id: string
    equipmentType: {
      nameFr: string
      nameAr: string
      nameEn: string
      icon?: string | null
    }
  }>
  functionalities: Array<{
    id: string
    functionalityType: {
      nameFr: string
      nameAr: string
      nameEn: string
      icon?: string | null
    }
  }>
  nearbyPlaces: Array<{
    id: string
    distance?: string | null
    nearbyType: {
      nameFr: string
      nameAr: string
      nameEn: string
      icon?: string | null
    }
  }>
  legalPapers: Array<{
    id: string
    isAvailable: boolean
    legalPaperType: {
      nameFr: string
      nameAr: string
      nameEn: string
    }
  }>
}

export interface EstateCard {
  id: string
  titleFr: string
  titleAr: string
  titleEn: string
  slug: string
  transaction: 'RENT' | 'SALE'
  status: string
  price: number | string | null
  priceUnit?: string | null
  showCommission?: boolean
  city: string
  district?: string | null
  surface?: number | string | null
  rooms?: number | null
  bedrooms?: number | null
  featured: boolean
  createdAt: Date | string
  category: {
    nameFr: string
    nameAr: string
    nameEn: string
    icon?: string | null
  }
  images: Array<{ url: string; isPrimary: boolean }>
}

export interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface FilterState {
  categorySlug?: string
  transactionType?: 'RENT' | 'SALE' | 'ALL'
  city?: string
  minPrice?: number
  maxPrice?: number
  sortBy?: 'newest' | 'oldest' | 'price_asc' | 'price_desc'
  search?: string
  page?: number
}

export interface StatsData {
  totalEstates: number
  availableEstates: number
  totalClients: number
  totalSales: number
  totalRevenue: number
  totalCommission: number
  netRevenue: number
  salesByPeriod: Array<{ period: string; count: number; revenue: number; commission: number }>
  estatesByCategory: Array<{ category: string; count: number }>
  recentOrders: Array<{ id: string; firstName: string; whatsapp: string; estateTitle: string; createdAt: string }>
}
