'use client'
// src/components/layout/TestimonialsSection.tsx
import { useEffect, useState } from 'react'
import { Star, Quote } from 'lucide-react'
import { useTranslations, useLocale } from 'next-intl'

interface Testimonial {
  id: string
  name: string
  role: string | null
  textFr: string
  textAr: string
  textEn: string
  rating: number
}

export default function TestimonialsSection() {
  const t = useTranslations('testimonials')
  const locale = useLocale()
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])

  useEffect(() => {
    fetch('/api/testimonials')
      .then(res => res.json())
      .then(data => setTestimonials(data.testimonials || []))
      .catch(() => {})
  }, [])

  const getText = (item: Testimonial) => {
    if (locale === 'ar') return item.textAr
    if (locale === 'en') return item.textEn
    return item.textFr
  }

  return (
    <div className="py-20 bg-white">
      <div className="container-main">
        <div className="text-center mb-12">
          <span className="text-brand-600 text-sm font-semibold uppercase tracking-widest mb-3 block">
            {t('title')}
          </span>
          <h2 className="section-title">{t('subtitle')}</h2>
          <p className="section-subtitle">{t('description')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <div key={item.id} className="card p-6 relative">
              <Quote className="w-8 h-8 text-brand-100 absolute top-4 right-4" />
              
              <div className="flex gap-1 mb-4">
                {Array.from({ length: item.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-gold-400 fill-gold-400" />
                ))}
              </div>

              <p className="text-neutral-600 leading-relaxed mb-6 text-sm">
                &ldquo;{getText(item)}&rdquo;
              </p>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-brand-700 font-bold">{item.name[0]}</span>
                </div>
                <div>
                  <div className="font-semibold text-neutral-900 text-sm">{item.name}</div>
                  {item.role && <div className="text-neutral-400 text-xs">{item.role}</div>}
                </div>
              </div>
            </div>
          ))}

          {testimonials.length === 0 && (
            <div className="col-span-3 text-center py-12 text-neutral-400">
              {t('empty')}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
