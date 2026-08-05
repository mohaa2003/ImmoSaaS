// src/app/estate/[slug]/page.tsx
import { notFound } from 'next/navigation'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { getTenant } from '@/lib/tenant'
import { formatPrice, getLocalizedField } from '@/lib/utils'
import EstateCard from '@/components/estate/EstateCard'
import OrderCallForm from '@/components/forms/OrderCallForm'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import {
  MapPin, Maximize2, BedDouble, Bath, Building2,
  CheckCircle, Home, ArrowLeft, Eye, Navigation
} from 'lucide-react'
import EstateGallery from '@/components/estate/EstateGallery'

interface Props {
  params: { slug: string }
}

async function getEstate(slug: string, agencyId: string | null) {
  return prisma.estate.findFirst({
    where: { slug, agencyId: agencyId || 'none' },
    include: {
      category: true,
      images: { orderBy: [{ isPrimary: 'desc' }, { order: 'asc' }] },
      properties: { include: { propertyType: { include: { subCategory: true } } } },
      equipments: { include: { equipmentType: { include: { subCategory: true } } } },
      functionalities: { include: { functionalityType: { include: { subCategory: true } } } },
      nearbyPlaces: { include: { nearbyType: { include: { subCategory: true } } } },
      legalPapers: { include: { legalPaperType: { include: { subCategory: true } } } },
    },
  })
}

async function getTypeCategories(agencyId: string | null) {
  return prisma.typeCategory.findMany({
    where: { agencyId: agencyId || 'none' },
    orderBy: { order: 'asc' },
    include: {
      subCategories: {
        orderBy: { order: 'asc' },
      },
    },
  })
}

async function getSimilarEstates(estate: NonNullable<Awaited<ReturnType<typeof getEstate>>>, agencyId: string | null) {
  return prisma.estate.findMany({
    where: {
      agencyId: agencyId || 'none',
      categoryId: estate.categoryId, id: { not: estate.id }, status: 'AVAILABLE',
    },
    include: {
      category: true,
      images: { where: { isPrimary: true }, take: 1 },
    },
    take: 4,
    orderBy: { createdAt: 'desc' },
  })
}

type EstateData = NonNullable<Awaited<ReturnType<typeof getEstate>>>

interface GroupedItems {
  categoryId: string | null
  categoryName: string
  properties: EstateData['properties']
  equipments: EstateData['equipments']
  functionalities: EstateData['functionalities']
  nearbyPlaces: EstateData['nearbyPlaces']
  legalPapers: EstateData['legalPapers']
}

function groupByTypeCategory(
  estate: NonNullable<Awaited<ReturnType<typeof getEstate>>>,
  typeCategories: Awaited<ReturnType<typeof getTypeCategories>>,
): GroupedItems[] {
  const groups: GroupedItems[] = []

  for (const tc of typeCategories) {
    const group: GroupedItems = {
      categoryId: tc.id,
      categoryName: tc.nameFr,
      properties: estate.properties.filter(p => p.propertyType.categoryId === tc.id).sort((a, b) => a.propertyType.nameFr.localeCompare(b.propertyType.nameFr)),
      equipments: estate.equipments.filter(e => e.equipmentType.categoryId === tc.id).sort((a, b) => a.equipmentType.nameFr.localeCompare(b.equipmentType.nameFr)),
      functionalities: estate.functionalities.filter(f => f.functionalityType.categoryId === tc.id).sort((a, b) => a.functionalityType.nameFr.localeCompare(b.functionalityType.nameFr)),
      nearbyPlaces: estate.nearbyPlaces.filter(n => n.nearbyType.categoryId === tc.id).sort((a, b) => a.nearbyType.nameFr.localeCompare(b.nearbyType.nameFr)),
      legalPapers: estate.legalPapers.filter(l => l.legalPaperType.categoryId === tc.id).sort((a, b) => a.legalPaperType.nameFr.localeCompare(b.legalPaperType.nameFr)),
    }
    const hasItems = group.properties.length > 0 || group.equipments.length > 0 ||
      group.functionalities.length > 0 || group.nearbyPlaces.length > 0 || group.legalPapers.length > 0
    if (hasItems) groups.push(group)
  }

  const ungrouped: GroupedItems = {
    categoryId: null,
    categoryName: 'Autres',
    properties: estate.properties.filter(p => !p.propertyType.categoryId).sort((a, b) => a.propertyType.nameFr.localeCompare(b.propertyType.nameFr)),
    equipments: estate.equipments.filter(e => !e.equipmentType.categoryId).sort((a, b) => a.equipmentType.nameFr.localeCompare(b.equipmentType.nameFr)),
    functionalities: estate.functionalities.filter(f => !f.functionalityType.categoryId).sort((a, b) => a.functionalityType.nameFr.localeCompare(b.functionalityType.nameFr)),
    nearbyPlaces: estate.nearbyPlaces.filter(n => !n.nearbyType.categoryId).sort((a, b) => a.nearbyType.nameFr.localeCompare(b.nearbyType.nameFr)),
    legalPapers: estate.legalPapers.filter(l => !l.legalPaperType.categoryId).sort((a, b) => a.legalPaperType.nameFr.localeCompare(b.legalPaperType.nameFr)),
  }
  const hasUngrouped = ungrouped.properties.length > 0 || ungrouped.equipments.length > 0 ||
    ungrouped.functionalities.length > 0 || ungrouped.nearbyPlaces.length > 0 || ungrouped.legalPapers.length > 0
  if (hasUngrouped) groups.push(ungrouped)

  return groups
}

interface SubCatGroup<T> {
  name: string;
  items: T[];
}

function groupBySubCat<T extends { propertyType?: { subCategoryId?: string | null; subCategory?: { nameFr: string } | null }; equipmentType?: { subCategoryId?: string | null; subCategory?: { nameFr: string } | null }; functionalityType?: { subCategoryId?: string | null; subCategory?: { nameFr: string } | null }; nearbyType?: { subCategoryId?: string | null; subCategory?: { nameFr: string } | null }; legalPaperType?: { subCategoryId?: string | null; subCategory?: { nameFr: string } | null } }>(items: T[], typeKey: 'propertyType' | 'equipmentType' | 'functionalityType' | 'nearbyType' | 'legalPaperType'): SubCatGroup<T>[] {
  const map = new Map<string, SubCatGroup<T>>()
  const ungrouped: T[] = []
  for (const item of items) {
    const typeInfo = (item as any)[typeKey]
    if (typeInfo?.subCategoryId && typeInfo?.subCategory) {
      if (!map.has(typeInfo.subCategoryId)) {
        map.set(typeInfo.subCategoryId, { name: typeInfo.subCategory.nameFr, items: [] })
      }
      map.get(typeInfo.subCategoryId)!.items.push(item)
    } else {
      ungrouped.push(item)
    }
  }
  const groups = Array.from(map.values())
  if (ungrouped.length > 0) groups.push({ name: 'Autres', items: ungrouped })
  return groups
}

export default async function EstateDetailPage({ params }: Props) {
  const { agency } = await getTenant()
  const agencyId = agency?.id ?? null
  const [estate, typeCategories] = await Promise.all([
    getEstate(params.slug, agencyId),
    getTypeCategories(agencyId),
  ])
  if (!estate) notFound()

  const cookieStore = cookies()
  const locale = cookieStore.get('locale')?.value || 'fr'
  const t = (field: string) => getLocalizedField(estate as Record<string, any>, field, locale)

  await prisma.estate.update({ where: { id: estate.id }, data: { viewCount: { increment: 1 } } })

  const [similar, settings] = await Promise.all([
    getSimilarEstates(estate, agencyId),
    prisma.siteSettings.findMany({ where: { agencyId: agencyId || 'none' } }),
  ])
  const settingsMap = Object.fromEntries(settings.map((s) => [s.key, s.value]))

  const transactionLabel = estate.transaction === 'RENT' ? 'À louer' : 'À vendre'
  const groupedSections = groupByTypeCategory(estate, typeCategories)
  const brand = agency
    ? { name: agency.name, logoUrl: agency.logoUrl, primaryColor: agency.primaryColor }
    : null

  return (
    <div className="min-h-screen bg-white">
      <Navbar settings={settingsMap} agency={brand} />

      <div className="pt-20">
        {/* Back */}
        <div className="container-main py-4">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
            <ArrowLeft className="w-4 h-4" />
            Retour aux annonces
          </Link>
        </div>

        {/* Image Gallery */}
        <div className="container-main mb-8">
          <EstateGallery
            images={estate.images}
            videoUrl={estate.videoUrl}
            title={t('title')}
          />
        </div>

        {/* Content */}
        <div className="container-main pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left — main info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Header */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-green-100 text-green-700 font-medium">
                    {estate.category?.nameFr}
                  </span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 font-medium">
                    {transactionLabel}
                  </span>
                  {estate.featured && (
                    <span className="text-xs px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-700 font-medium">
                      Mis en avant
                    </span>
                  )}
                </div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{t('title')}</h1>
                <div className="flex items-center gap-1.5 mt-2 text-gray-500">
                  <MapPin className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm">{[estate.district, estate.city].filter(Boolean).join(', ')}</span>
                </div>
                <div className="mt-4">
                  <span className="text-3xl font-bold text-green-700">{formatPrice(
                    estate.price != null && estate.showCommission && estate.transaction === 'SALE'
                      ? Number(estate.price) * 1.01
                      : Number(estate.price),
                    null,
                    locale
                  )}</span>
                  {estate.transaction === 'RENT' && estate.price != null && <span className="text-gray-400 text-sm ml-1">/mois</span>}
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {estate.surface && (
                  <div className="bg-gray-50 rounded-xl p-4 text-center">
                    <Maximize2 className="w-5 h-5 text-green-600 mx-auto mb-1" />
                    <p className="text-lg font-bold text-gray-900">{Number(estate.surface)} m²</p>
                    <p className="text-xs text-gray-500">Superficie</p>
                  </div>
                )}
                {estate.rooms && (
                  <div className="bg-gray-50 rounded-xl p-4 text-center">
                    <Home className="w-5 h-5 text-green-600 mx-auto mb-1" />
                    <p className="text-lg font-bold text-gray-900">{estate.rooms}</p>
                    <p className="text-xs text-gray-500">Pièces</p>
                  </div>
                )}
                {estate.bedrooms && (
                  <div className="bg-gray-50 rounded-xl p-4 text-center">
                    <BedDouble className="w-5 h-5 text-green-600 mx-auto mb-1" />
                    <p className="text-lg font-bold text-gray-900">{estate.bedrooms}</p>
                    <p className="text-xs text-gray-500">Chambres</p>
                  </div>
                )}
                {estate.bathrooms && (
                  <div className="bg-gray-50 rounded-xl p-4 text-center">
                    <Bath className="w-5 h-5 text-green-600 mx-auto mb-1" />
                    <p className="text-lg font-bold text-gray-900">{estate.bathrooms}</p>
                    <p className="text-xs text-gray-500">SDB</p>
                  </div>
                )}
              </div>

              {/* Description */}
              {t('description') && (
                <div className="bg-gray-50 rounded-xl p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">Description</h2>
                  <p className="text-gray-600 leading-relaxed whitespace-pre-line">{t('description')}</p>
                </div>
              )}

              {/* Location — commune-level only (privacy) */}
              {(estate.city || estate.district || estate.locationUrl) && (
                <div className="bg-gray-50 rounded-xl p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-green-600" />
                    Localisation
                  </h2>
                  <p className="text-sm text-gray-500 mb-3">
                    {[estate.district, estate.city].filter(Boolean).join(', ')}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        [estate.district, estate.city, 'Algérie'].filter(Boolean).join(', ')
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      <MapPin className="w-4 h-4" />
                      Voir sur Google Maps
                    </a>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                        [estate.district, estate.city, 'Algérie'].filter(Boolean).join(', ')
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-lg hover:border-green-400 hover:text-green-700 transition-colors text-sm font-medium"
                    >
                      <Navigation className="w-4 h-4" />
                      Itinéraire
                    </a>
                  </div>
                </div>
              )}

              {/* Grouped by TypeCategory */}
              {groupedSections.map((group) => (
                <div key={group.categoryName} className="space-y-4">
                  <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-2">{group.categoryName}</h2>

                  {/* Properties */}
                  {group.properties.length > 0 && (() => {
                    const subGroups = groupBySubCat(group.properties, 'propertyType')
                    const hasSub = subGroups.length > 1
                    return subGroups.map((sg, si) => (
                      <div key={si}>
                        {hasSub && <h3 className="text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">{sg.name}</h3>}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {sg.items.map((p) => (
                            <div key={p.id} className="flex items-center justify-between px-3 py-2 bg-green-50 border border-green-100 rounded-lg text-sm">
                              <span className="text-green-700 font-medium">{p.propertyType.nameFr}</span>
                              {p.value && (
                                <span className="text-green-900 font-bold">{p.value}{p.propertyType.unit ? ` ${p.propertyType.unit}` : ''}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  })()}

                  {/* Equipment */}
                  {group.equipments.length > 0 && (() => {
                    const subGroups = groupBySubCat(group.equipments, 'equipmentType')
                    const hasSub = subGroups.length > 1
                    return subGroups.map((sg, si) => (
                      <div key={si}>
                        {hasSub && <h3 className="text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">{sg.name}</h3>}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {sg.items.map((e) => (
                            <div key={e.id} className="flex items-center gap-2 text-sm text-gray-700">
                              <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                              {e.equipmentType.nameFr}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  })()}

                  {/* Functionalities */}
                  {group.functionalities.length > 0 && (() => {
                    const subGroups = groupBySubCat(group.functionalities, 'functionalityType')
                    const hasSub = subGroups.length > 1
                    return subGroups.map((sg, si) => (
                      <div key={si}>
                        {hasSub && <h3 className="text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">{sg.name}</h3>}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {sg.items.map((f) => (
                            <div key={f.id} className="flex items-center gap-2 text-sm text-gray-700">
                              <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                              {f.functionalityType.nameFr}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  })()}

                  {/* Nearby */}
                  {group.nearbyPlaces.length > 0 && (() => {
                    const subGroups = groupBySubCat(group.nearbyPlaces, 'nearbyType')
                    const hasSub = subGroups.length > 1
                    return subGroups.map((sg, si) => (
                      <div key={si}>
                        {hasSub && <h3 className="text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">{sg.name}</h3>}
                        <div className="flex flex-wrap gap-2">
                          {sg.items.map((n) => (
                            <span key={n.id} className="px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-full text-sm text-blue-700">
                              {n.nearbyType.nameFr}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))
                  })()}

                  {/* Legal papers */}
                  {group.legalPapers.length > 0 && (() => {
                    const subGroups = groupBySubCat(group.legalPapers, 'legalPaperType')
                    const hasSub = subGroups.length > 1
                    return subGroups.map((sg, si) => (
                      <div key={si}>
                        {hasSub && <h3 className="text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">{sg.name}</h3>}
                        <div className="grid grid-cols-2 gap-2">
                          {sg.items.map((l) => (
                            <div key={l.id} className="flex items-center gap-2 text-sm text-gray-700">
                              <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                              {l.legalPaperType.nameFr}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  })()}
                </div>
              ))}

              {/* Views */}
              <div className="flex items-center gap-1.5 text-sm text-gray-400">
                <Eye className="w-4 h-4" />
                {estate.viewCount} vues
              </div>
            </div>

            {/* Right — sticky order form */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 bg-white border border-gray-100 rounded-2xl shadow-lg p-6">
                <OrderCallForm estateId={estate.id} estateTitle={t('title')} />
              </div>
            </div>
          </div>

          {/* Similar estates */}
          {similar.length > 0 && (
            <div className="mt-16">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Biens similaires</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {similar.map((s) => (
                  <EstateCard
                    key={s.id}
                    estate={{
                      ...s,
                      price: s.price ? Number(s.price) : null,
                      priceUnit: s.priceUnit || 'DA',
                      showCommission: s.showCommission,
                      surface: s.surface ? Number(s.surface) : null,
                      createdAt: s.createdAt.toISOString(),
                      updatedAt: s.updatedAt.toISOString(),
                    } as any}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer settings={settingsMap} agency={brand} />
    </div>
  )
}
