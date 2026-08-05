'use client'
// src/components/layout/Footer.tsx
import Link from 'next/link'
import { Phone, Mail, MapPin, Facebook, Instagram, ArrowUpRight } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { AgencyBrand } from '@/components/layout/Navbar'

interface Props {
  settings?: Record<string, string>
  agency?: AgencyBrand | null
}

export default function Footer({ settings, agency }: Props) {
  const t = useTranslations('footer')
  const tc = useTranslations('common')

  const agencyName = agency?.name || settings?.agency_name || 'ImmoPro'
  const primaryColor = agency?.primaryColor || '#16a34a'
  const logoUrl = agency?.logoUrl || null

  return (
    <footer className="bg-neutral-900 text-white pt-20 pb-8">
      <div className="container-main">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              {logoUrl ? (
                <img src={logoUrl} alt={agencyName} className="w-10 h-10 rounded-lg object-cover" />
              ) : (
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: primaryColor }}>
                  <span className="text-white font-bold">IP</span>
                </div>
              )}
              <h3 className="font-display text-xl font-bold">
                {agencyName}
              </h3>
            </div>
            <p className="text-neutral-400 text-sm leading-relaxed mb-6">
              {t('description')}
            </p>
            <div className="flex gap-3">
              {settings?.facebook && (
                <a href={settings.facebook} target="_blank" rel="noopener noreferrer"
                   className="w-10 h-10 bg-neutral-800 rounded-lg flex items-center justify-center hover:bg-brand-600 transition-colors">
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {settings?.instagram && (
                <a href={settings.instagram} target="_blank" rel="noopener noreferrer"
                   className="w-10 h-10 bg-neutral-800 rounded-lg flex items-center justify-center hover:bg-brand-600 transition-colors">
                  <Instagram className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{t('links')}</h4>
            <ul className="space-y-3">
              {[
                { href: '/#home', label: tc('home') },
                { href: '/#estates', label: tc('properties') },
                { href: '/#about', label: tc('about') },
                { href: '/#contact', label: tc('contact') },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href}
                        className="text-neutral-400 hover:text-white text-sm transition-colors flex items-center gap-1">
                    {link.label}
                    <ArrowUpRight className="w-3 h-3" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{t('services')}</h4>
            <ul className="space-y-3 text-neutral-400 text-sm">
              <li>{t('buy')}</li>
              <li>{t('rent')}</li>
              <li>{t('sell')}</li>
              <li>{t('appraisal')}</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{t('contactTitle')}</h4>
            <ul className="space-y-3">
              {settings?.phone && (
                <li>
                  <a href={`https://wa.me/${settings.whatsapp?.replace(/\s/g, '') || settings.phone.replace(/\s/g, '')}`}
                     target="_blank" rel="noopener noreferrer"
                     className="flex items-center gap-3 text-neutral-400 hover:text-white text-sm transition-colors">
                    <Phone className="w-4 h-4 flex-shrink-0" />
                    {settings.phone}
                  </a>
                </li>
              )}
              {settings?.email && (
                <li>
                  <a href={`mailto:${settings.email}`}
                     className="flex items-center gap-3 text-neutral-400 hover:text-white text-sm transition-colors">
                    <Mail className="w-4 h-4 flex-shrink-0" />
                    {settings.email}
                  </a>
                </li>
              )}
              {settings?.address && (
                <li className="flex items-center gap-3 text-neutral-400 text-sm">
                  <MapPin className="w-4 h-4 flex-shrink-0" />
                  {settings.address}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-neutral-800 pt-8 text-center text-neutral-500 text-sm">
          <p>{t('copyright', { year: new Date().getFullYear() })}</p>
        </div>
      </div>
    </footer>
  )
}
