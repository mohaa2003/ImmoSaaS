// src/app/estate/[slug]/page.tsx
import { notFound } from 'next/navigation'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { formatPrice, getLocalizedField } from '@/lib/utils'
import EstateCard from '@/components/estate/EstateCard'
import OrderCallForm from '@/components/forms/OrderCallForm'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import {
  MapPin, Maximize2, BedDouble, Bath, Building2,
  CheckCircle, Home, ArrowLeft, Eye, Navigation
} from 'lucide-react'
import Image from 'next/image'

interface Props {
  params: { slug: string }
}

async function getEstate(slug: string) {
  return prisma.estate.findUnique({
    where: { slug },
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

async function getTypeCategories() {
  return prisma.typeCategory.findMany({
    orderBy: { order: 'asc' },
    include: {
      subCategories: {
        orderBy: { order: 'asc' },
      },
    },
  })
}

async function getSimilarEstates(estate: NonNullable<Awaited<ReturnType<typeof getEstate>>>) {
  return prisma.estate.findMany({
    where: { categoryId: estate.categoryId, id: { not: estate.id }, status: 'AVAILABLE' },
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
  const [estate, typeCategories] = await Promise.all([
    getEstate(params.slug),
    getTypeCategories(),
  ])
  if (!estate) notFound()

  const cookieStore = cookies()
  const locale = cookieStore.get('locale')?.value || 'fr'
  const t = (field: string) => getLocalizedField(estate as Record<string, any>, field, locale)

  await prisma.estate.update({ where: { id: estate.id }, data: { viewCount: { increment: 1 } } })

  const [similar, settings] = await Promise.all([
    getSimilarEstates(estate),
    prisma.siteSettings.findMany(),
  ])
  const settingsMap = Object.fromEntries(settings.map((s) => [s.key, s.value]))

  const transactionLabel = estate.transaction === 'RENT' ? 'À louer' : 'À vendre'
  const groupedSections = groupByTypeCategory(estate, typeCategories)
  const primaryImage = estate.images.find((img) => img.isPrimary) || estate.images[0]

  return (
    <div className="min-h-screen bg-white">
      <Navbar settings={settingsMap} />

      <div className="pt-20">
        {/* Back */}
        <div className="container-main py-4">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
            <ArrowLeft className="w-4 h-4" />
            Retour aux annonces
          </Link>
        </div>

        {/* Gallery */}
        <div className="container-main mb-8">
          {estate.images.length > 1 ? (
            <>
              {/* Mamaison layout: primary 60% / secondary 40% stacked */}
              <div className="flex flex-col md:flex-row gap-1 h-auto md:h-[500px]">
                {/* Primary image — left, 60% */}
                <div className="relative md:w-[60%] aspect-[4/3] md:aspect-auto overflow-hidden group cursor-pointer">
                  {primaryImage ? (
                    <Image
                      src={primaryImage.url}
                      alt={t('title')}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      priority
                    />
                  ) : (
                    <div className="w-full h-full bg-neutral-100 flex items-center justify-center">
                      <Home className="w-12 h-12 text-neutral-300" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                    <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium tracking-wide">Agrandir</span>
                  </div>
                </div>

                {/* Right column — 40%, stacked 2 images */}
                <div className="flex flex-row md:flex-col gap-1 md:w-[40%]">
                  {estate.images.slice(1, 3).map((img, i) => (
                    <div key={img.id} className="relative flex-1 overflow-hidden group cursor-pointer min-h-[150px] md:min-h-0">
                      <Image
                        src={img.url}
                        alt={t('title')}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                      {i === 1 && estate.images.length > 3 && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <span className="text-white text-xs font-medium tracking-wide">
                            +{estate.images.length - 3} photos
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {estate.images.length > 3 && (
                <button className="text-xs text-gray-500 hover:text-gray-700 underline mt-3 block">
                  Voir toutes les photos ({estate.images.length})
                </button>
              )}
            </>
          ) : (
            /* Single image: full width */
            <div className="relative aspect-[16/9] md:h-[500px] overflow-hidden">
              {primaryImage ? (
                <Image
                  src={primaryImage.url}
                  alt={t('title')}
                  fill
                  className="object-cover"
                  priority
                />
              ) : (
                <div className="w-full h-full bg-neutral-100 flex items-center justify-center">
                  <Home className="w-12 h-12 text-neutral-300" />
                </div>
              )}
            </div>
          )}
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
                  <span className="text-3xl font-bold text-green-700">{formatPrice(Number(estate.price), null, locale)}</span>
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

      <Footer settings={settingsMap} />
    </div>
  )
}
