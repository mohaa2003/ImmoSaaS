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
  Phone, CheckCircle, XCircle, Home, ArrowLeft, Eye, Navigation
} from 'lucide-react'
import EstateGallery from '@/components/estate/EstateGallery'

interface Props {
  params: { slug: string }
}

async function getEstate(slug: string) {
  return prisma.estate.findUnique({
    where: { slug },
    include: {
      category: true,
      owner: true,
      images: { orderBy: [{ isPrimary: 'desc' }, { order: 'asc' }] },
      properties: { include: { propertyType: true } },
      equipments: { include: { equipmentType: true } },
      functionalities: { include: { functionalityType: true } },
      nearbyPlaces: { include: { nearbyType: true } },
      legalPapers: { include: { legalPaperType: true } },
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

export default async function EstateDetailPage({ params }: Props) {
  const estate = await getEstate(params.slug)
  if (!estate) notFound()

  const cookieStore = cookies()
  const locale = cookieStore.get('locale')?.value || 'fr'
  const t = (field: string) => getLocalizedField(estate as Record<string, any>, field, locale)

  await prisma.estate.update({ where: { id: estate.id }, data: { viewCount: { increment: 1 } } })

  const similar = await getSimilarEstates(estate)
  const settings = await prisma.siteSettings.findMany()
  const settingsMap = Object.fromEntries(settings.map((s) => [s.key, s.value]))

  const transactionLabel = estate.transaction === 'RENT' ? 'À louer' : 'À vendre'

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
                  <span className="text-sm">{estate.address || estate.city}</span>
                </div>
                <div className="mt-4">
                  <span className="text-3xl font-bold text-green-700">{formatPrice(Number(estate.price))}</span>
                  {estate.transaction === 'RENT' && <span className="text-gray-400 text-sm ml-1">/mois</span>}
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {estate.surface && (
                  <div className="bg-gray-50 rounded-xl p-4 text-center">
                    <Maximize2 className="w-5 h-5 text-green-600 mx-auto mb-1" />
                    <p className="text-lg font-bold text-gray-900">{Number(estate.surface)} m²</p>
                    <p className="text-xs text-gray-500">Surface</p>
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
                    {estate.address && <>{estate.address}, </>}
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

              {/* Properties */}
              {estate.properties.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">Propriétés</h2>
                  <div className="flex flex-wrap gap-2">
                    {estate.properties.map((p) => (
                      <span key={p.id} className="px-3 py-1.5 bg-green-50 border border-green-100 rounded-full text-sm text-green-700">
                        {p.propertyType.nameFr}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Equipment */}
              {estate.equipments.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">Équipements</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {estate.equipments.map((e) => (
                      <div key={e.id} className="flex items-center gap-2 text-sm text-gray-700">
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        {e.equipmentType.nameFr}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Functionalities */}
              {estate.functionalities.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">Fonctionnalités</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {estate.functionalities.map((f) => (
                      <div key={f.id} className="flex items-center gap-2 text-sm text-gray-700">
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        {f.functionalityType.nameFr}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Nearby */}
              {estate.nearbyPlaces.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">À proximité</h2>
                  <div className="flex flex-wrap gap-2">
                    {estate.nearbyPlaces.map((n) => (
                      <span key={n.id} className="px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-full text-sm text-blue-700">
                        {n.nearbyType.nameFr}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Legal papers */}
              {estate.legalPapers.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">Documents légaux</h2>
                  <div className="grid grid-cols-2 gap-2">
                    {estate.legalPapers.map((l) => (
                      <div key={l.id} className="flex items-center gap-2 text-sm text-gray-700">
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        {l.legalPaperType.nameFr}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Owner */}
              {estate.owner && (
                <div className="bg-gray-50 rounded-xl p-5">
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">Propriétaire</h2>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-green-700 font-bold text-lg">
                        {(estate.owner as any).name?.[0]?.toUpperCase() || 'P'}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{(estate.owner as any).name}</p>
                      {estate.owner.phone && (
                        <div className="text-sm text-gray-500 flex items-center gap-1.5 mt-0.5">
                          <Phone className="w-3.5 h-3.5" />
                          {estate.owner.phone}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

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
                      price: Number(s.price),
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
