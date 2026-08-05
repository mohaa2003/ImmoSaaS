'use client'
// src/components/layout/Navbar.tsx
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Menu, X, Globe } from 'lucide-react'
import { useTranslations, useLocale } from 'next-intl'
import { cn } from '@/lib/utils'

export interface AgencyBrand {
  name: string
  logoUrl: string | null
  primaryColor: string
}

interface NavbarProps {
  settings?: Record<string, string>
  agency?: AgencyBrand | null
}

const LANGUAGES = [
  { code: 'fr', label: 'Français' },
  { code: 'ar', label: 'العربية' },
  { code: 'en', label: 'English' },
]

export default function Navbar({ settings, agency }: NavbarProps) {
  const t = useTranslations('nav')
  const tc = useTranslations('common')
  const locale = useLocale()
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [langOpen, setLangOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const changeLocale = useCallback((code: string) => {
    document.cookie = `locale=${code}; path=/; max-age=${60 * 60 * 24 * 365}`
    setLangOpen(false)
    window.dispatchEvent(new Event('locale-changed'))
    window.location.reload()
  }, [])

  const agencyName = agency?.name || settings?.agency_name || 'ImmoPro'
  const primaryColor = agency?.primaryColor || undefined
  const logoUrl = agency?.logoUrl || null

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
          <Link href="/" className="flex items-center gap-2">
            {logoUrl ? (
              <img src={logoUrl} alt={agencyName} className="w-8 h-8 rounded-lg object-cover" />
            ) : (
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: primaryColor || '#16a34a' }}
              >
                <span className="text-white font-bold text-sm">IP</span>
              </div>
            )}
            <span className="font-display font-bold text-lg text-neutral-900">
              {agencyName}
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <a href="/#home" className="nav-link px-4 py-2 rounded-lg hover:bg-neutral-50">
              {t('home')}
            </a>
            <Link href="/deposer" className="nav-link px-4 py-2 rounded-lg hover:bg-neutral-50 text-brand-600 font-medium" style={primaryColor ? { color: primaryColor } : undefined}>
              {t('sellProperty')}
            </Link>
            <a href="/#not-found" className="nav-link px-4 py-2 rounded-lg hover:bg-neutral-50">
              {t('notFound')}
            </a>
            <a href="/#about" className="nav-link px-4 py-2 rounded-lg hover:bg-neutral-50">
              {t('about')}
            </a>
            <a href="/#testimonials" className="nav-link px-4 py-2 rounded-lg hover:bg-neutral-50">
              {t('testimonials')}
            </a>
          </nav>

          <div className="flex items-center gap-2">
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

            <button
              className="md:hidden btn-ghost p-2"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {isOpen && (
          <div className="md:hidden border-t border-neutral-100 py-3 space-y-1">
            <a href="/#home" className="block px-4 py-2.5 text-sm font-medium text-neutral-700 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg transition-colors" onClick={() => setIsOpen(false)}>
              {t('home')}
            </a>
            <Link href="/deposer" className="block px-4 py-2.5 text-sm font-medium text-brand-600 hover:bg-brand-50 rounded-lg transition-colors" style={primaryColor ? { color: primaryColor } : undefined} onClick={() => setIsOpen(false)}>
              {t('sellProperty')}
            </Link>
            <a href="/#not-found" className="block px-4 py-2.5 text-sm font-medium text-neutral-700 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg transition-colors" onClick={() => setIsOpen(false)}>
              {t('notFound')}
            </a>
            <a href="/#about" className="block px-4 py-2.5 text-sm font-medium text-neutral-700 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg transition-colors" onClick={() => setIsOpen(false)}>
              {t('about')}
            </a>
            <a href="/#testimonials" className="block px-4 py-2.5 text-sm font-medium text-neutral-700 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg transition-colors" onClick={() => setIsOpen(false)}>
              {t('testimonials')}
            </a>
          </div>
        )}
      </div>
    </header>
  )
}
