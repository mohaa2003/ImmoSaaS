// src/components/layout/TestimonialsSection.tsx
import { prisma } from '@/lib/prisma'
import { Star, Quote } from 'lucide-react'

async function getTestimonials() {
  return prisma.testimonial.findMany({
    where: { isActive: true },
    orderBy: { order: 'asc' },
  })
}

export default async function TestimonialsSection() {
  const testimonials = await getTestimonials()

  return (
    <div className="py-20 bg-white">
      <div className="container-main">
        <div className="text-center mb-12">
          <span className="text-brand-600 text-sm font-semibold uppercase tracking-widest mb-3 block">
            Témoignages
          </span>
          <h2 className="section-title">Ce que disent nos clients</h2>
          <p className="section-subtitle">Plus de 500 familles nous ont fait confiance</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.id} className="card p-6 relative">
              <Quote className="w-8 h-8 text-brand-100 absolute top-4 right-4" />
              
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-gold-400 fill-gold-400" />
                ))}
              </div>

              <p className="text-neutral-600 leading-relaxed mb-6 text-sm">
                &ldquo;{t.textFr}&rdquo;
              </p>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-brand-700 font-bold">{t.name[0]}</span>
                </div>
                <div>
                  <div className="font-semibold text-neutral-900 text-sm">{t.name}</div>
                  {t.role && <div className="text-neutral-400 text-xs">{t.role}</div>}
                </div>
              </div>
            </div>
          ))}

          {testimonials.length === 0 && (
            <div className="col-span-3 text-center py-12 text-neutral-400">
              Les témoignages seront ajoutés bientôt.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
