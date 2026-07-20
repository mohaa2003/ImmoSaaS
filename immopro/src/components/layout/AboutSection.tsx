'use client'
// src/components/layout/AboutSection.tsx
import { Phone, MapPin, Mail, Facebook, Instagram, Award, Home, Users, Star } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface Props {
  settings?: Record<string, string>
}

export default function AboutSection({ settings }: Props) {
  const ta = useTranslations('about')

  const STATS = [
    { icon: Award, value: '10+', label: ta('years') },
    { icon: Home, value: '500+', label: 'Biens vendus' },
    { icon: Users, value: '1000+', label: ta('clients') },
    { icon: Star, value: '4.9', label: 'Note moyenne' },
  ]

  return (
    <div className="py-20 bg-neutral-50">
      <div className="container-main">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="text-brand-600 text-sm font-semibold uppercase tracking-widest mb-3 block">
              {ta('title')}
            </span>
            <h2 className="section-title mb-4">
              {ta('title')}
            </h2>
            <p className="text-neutral-600 leading-relaxed mb-6">
              <strong className="text-brand-700">{settings?.agency_name || 'ImmoPro'}</strong>{' '}
              {ta('description')}
            </p>

            <div className="space-y-3">
              {settings?.phone && (
                <a
                  href={`https://wa.me/${settings.whatsapp?.replace(/\s/g, '') || settings.phone?.replace(/\s/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-neutral-700 hover:text-brand-600 transition-colors"
                >
                  <div className="w-9 h-9 bg-brand-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Phone className="w-4 h-4 text-brand-500" />
                  </div>
                  <span>{settings.phone}</span>
                </a>
              )}
              {settings?.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-3 text-neutral-700 hover:text-brand-600 transition-colors"
                >
                  <div className="w-9 h-9 bg-brand-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Mail className="w-4 h-4 text-brand-500" />
                  </div>
                  <span>{settings.email}</span>
                </a>
              )}
              {settings?.address && (
                <div className="flex items-center gap-3 text-neutral-700">
                  <div className="w-9 h-9 bg-brand-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-4 h-4 text-brand-500" />
                  </div>
                  <span>{settings.address}</span>
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              {settings?.facebook && (
                <a href={settings.facebook} target="_blank" rel="noopener noreferrer"
                   className="w-10 h-10 bg-white border border-neutral-200 rounded-lg flex items-center justify-center hover:bg-brand-50 hover:border-brand-200 transition-colors">
                  <Facebook className="w-4 h-4 text-neutral-500" />
                </a>
              )}
              {settings?.instagram && (
                <a href={settings.instagram} target="_blank" rel="noopener noreferrer"
                   className="w-10 h-10 bg-white border border-neutral-200 rounded-lg flex items-center justify-center hover:bg-brand-50 hover:border-brand-200 transition-colors">
                  <Instagram className="w-4 h-4 text-neutral-500" />
                </a>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            {STATS.map(({ icon: Icon, value, label }) => (
              <div key={label} className="card p-6 text-center hover:shadow-estate transition-shadow duration-300">
                <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-brand-500" />
                </div>
                <div className="font-display text-3xl font-bold text-neutral-900 mb-1">{value}</div>
                <div className="text-sm text-neutral-500">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
