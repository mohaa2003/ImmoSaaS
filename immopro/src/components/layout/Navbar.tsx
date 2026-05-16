'use client'
// src/components/layout/Navbar.tsx
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Menu, X, Globe } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavbarProps {
  settings?: Record<string, string>
}

const NAV_LINKS = [
  { href: '/#home', labelFr: 'Accueil', labelAr: 'الرئيسية', labelEn: 'Home' },
  { href: '/#not-found', labelFr: 'Pas trouvé ?', labelAr: 'لم أجد ما أبحث عنه', labelEn: "Didn't find?" },
  { href: '/#about', labelFr: 'Qui sommes-nous', labelAr: 'من نحن', labelEn: 'About Us' },
  { href: '/#testimonials', labelFr: 'Témoignages', labelAr: 'آراء العملاء', labelEn: 'Testimonials' },
]

const LANGUAGES = [
  { code: 'fr', label: 'Français' },
  { code: 'ar', label: 'العربية' },
  { code: 'en', label: 'English' },
]

export default function Navbar({ settings }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [locale, setLocale] = useState('fr')
  const [langOpen, setLangOpen] = useState(false)

  useEffect(() => {
    const saved = document.cookie.match(/locale=([^;]+)/)?.[1] || 'fr'
    setLocale(saved)
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const changeLocale = useCallback((code: string) => {
    document.cookie = `locale=${code}; path=/; max-age=${60 * 60 * 24 * 365}`
    setLocale(code)
    setLangOpen(false)
    window.location.reload()
  }, [])

  const getLabel = (link: typeof NAV_LINKS[0]) => {
    if (locale === 'ar') return link.labelAr
    if (locale === 'en') return link.labelEn
    return link.labelFr
  }

  const agencyName = settings?.agency_name || 'ImmoPro'

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled
          ? 'bg-white/95 backdrop-blur-sm shadow-sm border-b border-neutral-100'
          : 'bg-transparent'
      )}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="container-main">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">IP</span>
            </div>
            <span className="font-display font-bold text-lg text-neutral-900">
              {agencyName}
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="nav-link px-4 py-2 rounded-lg hover:bg-neutral-50"
              >
                {getLabel(link)}
              </a>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Language switcher */}
            <div className="relative">
              <button
                onClick={() => setLangOpen(!langOpen)}
                className="btn-ghost text-sm gap-1.5"
              >
                <Globe className="w-4 h-4" />
                <span className="hidden sm:inline uppercase">{locale}</span>
              </button>
              {langOpen && (
                <div className="absolute right-0 top-full mt-1 bg-white border border-neutral-100 rounded-lg shadow-lg overflow-hidden z-50 min-w-[130px]">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => changeLocale(lang.code)}
                      className={cn(
                        'w-full text-left px-4 py-2.5 text-sm hover:bg-neutral-50 transition-colors',
                        locale === lang.code ? 'text-brand-600 font-medium bg-brand-50' : 'text-neutral-700'
                      )}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile menu toggle */}
            <button
              className="md:hidden btn-ghost p-2"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {isOpen && (
          <div className="md:hidden border-t border-neutral-100 py-3 space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="block px-4 py-2.5 text-sm font-medium text-neutral-700 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg transition-colors"
                onClick={() => setIsOpen(false)}
              >
                {getLabel(link)}
              </a>
            ))}
          </div>
        )}
      </div>
    </header>
  )
}
