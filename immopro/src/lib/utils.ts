// src/lib/utils.ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number | string, locale = 'fr') {
  const num = typeof price === 'string' ? parseFloat(price) : price
  return new Intl.NumberFormat('fr-DZ', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num) + ' DA'
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function generateSlug(title: string): string {
  return slugify(title) + '-' + Math.random().toString(36).slice(2, 7)
}

export function getTransactionLabel(type: string, locale = 'fr') {
  const labels: Record<string, Record<string, string>> = {
    RENT: { fr: 'À louer', ar: 'للإيجار', en: 'For Rent' },
    SALE: { fr: 'À vendre', ar: 'للبيع', en: 'For Sale' },
  }
  return labels[type]?.[locale] ?? type
}

export function getStatusLabel(status: string, locale = 'fr') {
  const labels: Record<string, Record<string, string>> = {
    AVAILABLE: { fr: 'Disponible', ar: 'متاح', en: 'Available' },
    RENTED: { fr: 'Loué', ar: 'مؤجر', en: 'Rented' },
    SOLD: { fr: 'Vendu', ar: 'مباع', en: 'Sold' },
    RESERVED: { fr: 'Réservé', ar: 'محجوز', en: 'Reserved' },
    UNAVAILABLE: { fr: 'Non disponible', ar: 'غير متاح', en: 'Unavailable' },
  }
  return labels[status]?.[locale] ?? status
}

export function getLocalizedField(
  obj: Record<string, any>,
  field: string,
  locale: string
): string {
  const localeSuffix = locale.charAt(0).toUpperCase() + locale.slice(1)
  return obj[`${field}${localeSuffix}`] || obj[`${field}Fr`] || obj[field] || ''
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}
