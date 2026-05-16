// src/app/page.tsx
import { Suspense } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import HeroSection from '@/components/layout/HeroSection'
import EstatesSection from '@/components/estate/EstatesSection'
import DemandSection from '@/components/forms/DemandSection'
import AboutSection from '@/components/layout/AboutSection'
import TestimonialsSection from '@/components/layout/TestimonialsSection'
import { prisma } from '@/lib/prisma'

export const revalidate = 60 // ISR: revalidate every 60s

async function getInitialData() {
  const [categories, settings] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    }),
    prisma.siteSettings.findMany(),
  ])

  const settingsMap = Object.fromEntries(settings.map((s) => [s.key, s.value]))
  return { categories, settings: settingsMap }
}

export default async function HomePage() {
  const { categories, settings } = await getInitialData()

  return (
    <div className="min-h-screen bg-white">
      <Navbar settings={settings} />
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
      <Footer settings={settings} />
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
