// src/app/page.tsx
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import HeroSection from '@/components/layout/HeroSection'
import EstatesSection from '@/components/estate/EstatesSection'
import DemandSection from '@/components/forms/DemandSection'
import AboutSection from '@/components/layout/AboutSection'
import TestimonialsSection from '@/components/layout/TestimonialsSection'
import MarketingLanding from '@/components/marketing/MarketingLanding'
import { prisma } from '@/lib/prisma'
import { getTenant, isAgencyUsable } from '@/lib/tenant'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const { agency } = await getTenant()
  if (!agency) {
    return {
      title: 'ImmoPro SaaS – Plateforme immobilière multi-agences',
      description:
        "Créez votre agence immobilière en ligne en quelques minutes. Portail trilingue, sous-domaine dédié, gestion complète des biens, clients et ventes. Essai gratuit 14 jours.",
    }
  }
  return {
    title: `${agency.name} – Agence Immobilière`,
    description: `Découvrez les biens immobiliers de ${agency.name} : vente et location d'appartements, villas, locaux commerciaux.`,
  }
}

async function getAgencyData(agencyId: string) {
  const [categories, settings] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true, agencyId },
      orderBy: { order: 'asc' },
    }),
    prisma.siteSettings.findMany({ where: { agencyId } }),
  ])

  const settingsMap = Object.fromEntries(settings.map((s) => [s.key, s.value]))
  return { categories, settings: settingsMap }
}

export default async function HomePage() {
  const { agency, slug } = await getTenant()

  // Apex domain (immoprodz.com) or unknown subdomain → marketing landing.
  if (!agency || !slug) {
    return <MarketingLanding />
  }

  // Locked / expired trial → trial-expired page.
  if (!isAgencyUsable(agency)) {
    redirect('/trial-expired')
  }

  const { categories, settings } = await getAgencyData(agency.id)
  const brand = { name: agency.name, logoUrl: agency.logoUrl, primaryColor: agency.primaryColor }

  return (
    <div className="min-h-screen bg-white">
      <Navbar settings={settings} agency={brand} />
      <main>
        <section id="home">
          <HeroSection />
          <Suspense fallback={<EstatesSectionSkeleton />}>
            <EstatesSection categories={categories} />
          </Suspense>
        </section>
        <section id="not-found">
          <DemandSection />
        </section>
        <section id="about">
          <AboutSection settings={settings} />
        </section>
        <section id="testimonials">
          <TestimonialsSection />
        </section>
      </main>
      <Footer settings={settings} agency={brand} />
    </div>
  )
}

function EstatesSectionSkeleton() {
  return (
    <div className="container-main py-12">
      <div className="h-8 skeleton w-48 mb-8" />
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
    </div>
  )
}
