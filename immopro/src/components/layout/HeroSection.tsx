'use client'
// src/components/layout/HeroSection.tsx
import { useRef } from 'react'
import { Search, Home, Users, TrendingUp } from 'lucide-react'
import { useTranslations, useLocale } from 'next-intl'

interface HeroSectionProps {
  totalEstates?: number
}

export default function HeroSection({ totalEstates = 0 }: HeroSectionProps) {
  const t = useTranslations('hero')
  const tc = useTranslations('common')
  const ta = useTranslations('about')
  const te = useTranslations('estates')
  const locale = useLocale()
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSearch = () => {
    const val = inputRef.current?.value || ''
    window.dispatchEvent(new CustomEvent('estate-search', { detail: { search: val } }))
    document.getElementById('estates-section')?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch()
  }

  return (
    <section id="home" className="relative min-h-[85vh] flex items-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-primary-hover" />
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
      </div>

      <div className="container-main relative z-10 py-20" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 mb-6">
            <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
            <span className="text-white/90 text-sm font-medium">
              +{totalEstates} {te('available').toLowerCase()}
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl font-display font-bold text-white leading-tight mb-6">
            {t('title')}{' '}
            <span className="text-white/70">{t('titleHighlight')}</span>
          </h1>

          <p className="font-heading md:text-xl mb-10 max-w-xl leading-relaxed" style={{ fontSize: '1.125rem', lineHeight: '1.75rem', color: 'rgba(255,255,255,0.8)' }}>
            {t('subtitle')}
          </p>

          <div className="flex items-center bg-white rounded-none p-2 shadow-2xl max-w-xl">
            <div className="flex-1 flex items-center gap-3 px-4">
              <Search className="w-5 h-5 text-neutral-400 flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                placeholder={t('searchPlaceholder')}
                onKeyDown={handleKeyDown}
                className="w-full py-3 text-neutral-900 placeholder-neutral-400 outline-none bg-transparent"
              />
            </div>
            <button
              onClick={handleSearch}
              className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-none font-medium transition-colors flex items-center gap-2 flex-shrink-0"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">{tc('search')}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6 mt-16 max-w-lg">
          <div className="text-center">
            <Home className="w-6 h-6 text-white/60 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">10+</div>
            <div className="text-white/60 text-sm">{ta('years')}</div>
          </div>
          <div className="text-center">
            <TrendingUp className="w-6 h-6 text-white/60 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">500+</div>
            <div className="text-white/60 text-sm">Biens vendus</div>
          </div>
          <div className="text-center">
            <Users className="w-6 h-6 text-white/60 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">1000+</div>
            <div className="text-white/60 text-sm">{ta('clients')}</div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path d="M0 100L60 85C120 70 240 40 360 30C480 20 600 30 720 35C840 40 960 40 1080 45C1200 50 1320 60 1380 65L1440 70V100H0Z" fill="#FAFAF8" />
        </svg>
      </div>
    </section>
  )
}
