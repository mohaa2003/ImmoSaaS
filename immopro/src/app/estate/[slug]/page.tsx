// src/app/estate/[slug]/page.tsx
import { notFound } from 'next/navigation'
import { cookies } from 'next/headers'
import Image from 'next/image'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { formatPrice, getLocalizedField } from '@/lib/utils'
import EstateCard from '@/components/estate/EstateCard'
import OrderCallForm from '@/components/forms/OrderCallForm'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import {
  MapPin, Maximize2, BedDouble, Bath, Building2,
  Star, Phone, CheckCircle, XCircle, Home, ArrowLeft,
  Calendar, Eye
} from 'lucide-react'

interface Props {
  params: { slug: string }
}

async function getEstate(slug: string) {
  const estate = await prisma.estate.findUnique({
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
  return estate
}

async function getSimilarEstates(estate: NonNullable<Awaited<ReturnType<typeof getEstate>>>) {
  return prisma.estate.findMany({
    where: {
      categoryId: estate.categoryId,
      id: { not: estate.id },
      status: 'AVAILABLE',
    },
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

  // Get locale from cookie
  const cookieStore = cookies()
  const locale = cookieStore.get('locale')?.value || 'fr'
  const t = (field: string) => getLocalizedField(estate as Record<string, any>, field, locale)

  // Increment view count
  await prisma.estate.update({ where: { id: estate.id }, data: { viewCount: { increment: 1 } } })

  const similar = await getSimilarEstates(estate)
  const settings = await prisma.siteSettings.findMany()
  const settingsMap = Object.fromEntries(settings.map((s) => [s.key, s.value]))

  const primaryImage = estate.images.find((img) => img.isPrimary) || estate.images[0]

  return (
    <div className="min-h-screen bg-white">
      <Navbar settings={settingsMap} />

      <div className="pt-20">
        {/* Back */}
        <div className="container-main py-4">
          <Link href="/" className="btn-ghost gap-2 text-sm">
            <ArrowLeft className="w-4 h-4" />
            Retour aux annonces
          </Link>
        </div>

        {/* Image Gallery */}
        <div className="container-main pb-6">
          <div className="grid grid-cols-4 grid-rows-2 gap-2 h-80 sm:h-[420px] rounded-xl overflow-hidden">
            {estate.images.slice(0, 5).map((img, i) => (
              <div
                key={img.id}
                className={i === 0 ? 'col-span-2 row-span-2' : 'col-span-1 row-span-1'}
              >
                <div className="relative w-full h-full bg-neutral-100">
                  <Image
                    src={img.url}
                    alt={img.alt || t('title')}
                    fill
                    className="object-cover hover:opacity-95 transition-opacity"
                    sizes="(max-width: 640px) 100vw, 50vw"
                  />
                </div>
              </div>
            ))}
            {estate.images.length === 0 && (
              <div className="col-span-4 row-span-2 bg-neutral-100 flex items-center justify-center">
                <Home className="w-20 h-20 text-neutral-300" />
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="container-main pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Details */}
            <div className="lg:col-span-2 space-y-8">
              {/* Title & Meta */}
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="badge bg-brand-600 text-white border-0">
                    {estate.category.icon} {estate.category.nameFr}
                  </span>
                  <span className={`badge ${estate.transactionType === 'RENT' ? 'bg-blue-100 text-blue-700' : 'bg-brand-100 text-brand-700'} border-0`}>
                    {estate.transactionType === 'RENT' ? 'À louer' : 'À vendre'}
                  </span>
                  {estate.isFeatured && (
                    <span className="badge bg-gold-100 text-gold-700 border-0 gap-1">
                      <Star className="w-3 h-3 fill-current" />
                      En vedette
                    </span>
                  )}
                </div>

                <h1 className="font-display text-3xl font-bold text-neutral-900 mb-2">
                  {t('title')}
                </h1>

                <div className="flex items-center gap-4 text-neutral-500 text-sm">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" />
                    {estate.district ? `${estate.district}, ` : ''}{estate.city}
                    {estate.address && ` — ${estate.address}`}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Eye className="w-4 h-4" />
                    {estate.viewCount} vues
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    {new Date(estate.createdAt).toLocaleDateString('fr-DZ')}
                  </span>
                </div>
              </div>

              {/* Key Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {estate.surface && (
                  <div className="bg-neutral-50 rounded-xl p-4 text-center">
                    <Maximize2 className="w-5 h-5 text-brand-500 mx-auto mb-1" />
                    <div className="font-semibold text-neutral-900">{String(estate.surface)} m²</div>
                    <div className="text-xs text-neutral-400">Surface</div>
                  </div>
                )}
                {estate.rooms && (
                  <div className="bg-neutral-50 rounded-xl p-4 text-center">
                    <Home className="w-5 h-5 text-brand-500 mx-auto mb-1" />
                    <div className="font-semibold text-neutral-900">{estate.rooms}</div>
                    <div className="text-xs text-neutral-400">Pièces</div>
                  </div>
                )}
                {estate.bedrooms && (
                  <div className="bg-neutral-50 rounded-xl p-4 text-center">
                    <BedDouble className="w-5 h-5 text-brand-500 mx-auto mb-1" />
                    <div className="font-semibold text-neutral-900">{estate.bedrooms}</div>
                    <div className="text-xs text-neutral-400">Chambres</div>
                  </div>
                )}
                {estate.bathrooms && (
                  <div className="bg-neutral-50 rounded-xl p-4 text-center">
                    <Bath className="w-5 h-5 text-brand-500 mx-auto mb-1" />
                    <div className="font-semibold text-neutral-900">{estate.bathrooms}</div>
                    <div className="text-xs text-neutral-400">SDB</div>
                  </div>
                )}
              </div>

              {/* Description */}
              {estate.descriptionFr && (
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900 mb-3">Description</h2>
                  <p className="text-neutral-600 leading-relaxed whitespace-pre-line">
                    {estate.descriptionFr}
                  </p>
                </div>
              )}

              {/* Properties */}
              {estate.properties.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900 mb-3">Caractéristiques</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {estate.properties.map((prop) => (
                      <div key={prop.id} className="flex justify-between items-center py-2 px-3 bg-neutral-50 rounded-lg">
                        <span className="text-sm text-neutral-500">{prop.propertyType.nameFr}</span>
                        <span className="text-sm font-medium text-neutral-800">
                          {prop.value}{prop.propertyType.unit ? ` ${prop.propertyType.unit}` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Equipments */}
              {estate.equipments.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900 mb-3">Équipements</h2>
                  <div className="flex flex-wrap gap-2">
                    {estate.equipments.map((eq) => (
                      <span key={eq.id} className="flex items-center gap-2 px-3 py-1.5 bg-brand-50 text-brand-700 rounded-full text-sm font-medium">
                        {eq.equipmentType.icon && <span>{eq.equipmentType.icon}</span>}
                        {eq.equipmentType.nameFr}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Functionalities */}
              {estate.functionalities.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900 mb-3">Fonctionnalités</h2>
                  <div className="flex flex-wrap gap-2">
                    {estate.functionalities.map((fn) => (
                      <span key={fn.id} className="flex items-center gap-2 px-3 py-1.5 bg-gold-50 text-gold-700 rounded-full text-sm font-medium">
                        {fn.functionalityType.icon && <span>{fn.functionalityType.icon}</span>}
                        {fn.functionalityType.nameFr}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Nearby */}
              {estate.nearbyPlaces.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900 mb-3">À proximité</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {estate.nearbyPlaces.map((nb) => (
                      <div key={nb.id} className="flex items-center gap-2 text-sm text-neutral-600 bg-neutral-50 rounded-lg px-3 py-2">
                        <span>{nb.nearbyType.icon}</span>
                        <span>{nb.nearbyType.nameFr}</span>
                        {nb.distance && <span className="text-neutral-400 ml-auto">{nb.distance}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Legal Papers */}
              {estate.legalPapers.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900 mb-3">Documents légaux</h2>
                  <div className="space-y-2">
                    {estate.legalPapers.map((lp) => (
                      <div key={lp.id} className="flex items-center gap-3 py-2">
                        {lp.isAvailable ? (
                          <CheckCircle className="w-5 h-5 text-brand-500 flex-shrink-0" />
                        ) : (
                          <XCircle className="w-5 h-5 text-neutral-300 flex-shrink-0" />
                        )}
                        <span className={`text-sm ${lp.isAvailable ? 'text-neutral-700' : 'text-neutral-400'}`}>
                          {lp.legalPaperType.nameFr}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Owner */}
              {estate.owner && (
                <div className="bg-neutral-50 rounded-xl p-5">
                  <h2 className="text-lg font-semibold text-neutral-900 mb-3">Propriétaire</h2>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-brand-100 rounded-full flex items-center justify-center">
                      <span className="text-brand-700 font-bold text-lg">
                        {estate.owner.firstName[0]}
                      </span>
                    </div>
                    <div>
                      <div className="font-medium text-neutral-900">
                        {estate.owner.firstName} {estate.owner.lastName}
                      </div>
                      {estate.owner.phone && (
                        <div className="text-sm text-neutral-500 flex items-center gap-1.5 mt-0.5">
                          <Phone className="w-3.5 h-3.5" />
                          {estate.owner.phone}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Price & Order */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-4">
                <div className="card p-6">
                  <div className="mb-4">
                    <div className="font-display text-3xl font-bold text-brand-700">
                      {formatPrice(String(estate.price))}
                    </div>
                    {estate.transactionType === 'RENT' && (
                      <div className="text-neutral-400 text-sm">par mois</div>
                    )}
                  </div>
                  <OrderCallForm estateId={estate.id} estateTitle={t('title')} />
                </div>

                <div className="text-center text-xs text-neutral-400">
                  Notre agent vous contactera sous 24h
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Estates */}
        {similar.length > 0 && (
          <div className="bg-neutral-50 py-16">
            <div className="container-main">
              <h2 className="section-title mb-8">Biens similaires</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {similar.map((s) => (
                  <EstateCard
                    key={s.id}
                    estate={{
                      ...s,
                      price: Number(s.price),
                      surface: s.surface ? Number(s.surface) : null,
                      images: s.images,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer settings={settingsMap} />
    </div>
  )
}
