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
    <div className="py-20 bg-background">
      <div className="container-main">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="text-primary text-sm font-semibold uppercase tracking-widest mb-3 block">
              {ta('title')}
            </span>
            <h2 className="section-title mb-4">
              {ta('title')}
            </h2>
            <p className="text-text-secondary leading-relaxed mb-6">
              <strong className="text-primary">{settings?.agency_name || 'ImmoPro'}</strong>{' '}
              {ta('description')}
            </p>

            <div className="space-y-3">
              {settings?.phone && (
                <a
                  href={`https://wa.me/${settings.whatsapp?.replace(/\s/g, '') || settings.phone?.replace(/\s/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-text-secondary hover:text-primary transition-colors"
                >
                  <div className="w-9 h-9 bg-tag rounded-none flex items-center justify-center flex-shrink-0">
                    <Phone className="w-4 h-4 text-primary" />
                  </div>
                  <span>{settings.phone}</span>
                </a>
              )}
              {settings?.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-3 text-text-secondary hover:text-primary transition-colors"
                >
                  <div className="w-9 h-9 bg-tag rounded-none flex items-center justify-center flex-shrink-0">
                    <Mail className="w-4 h-4 text-primary" />
                  </div>
                  <span>{settings.email}</span>
                </a>
              )}
              {settings?.address && (
                <div className="flex items-center gap-3 text-text-secondary">
                  <div className="w-9 h-9 bg-tag rounded-none flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-4 h-4 text-primary" />
                  </div>
                  <span>{settings.address}</span>
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              {settings?.facebook && (
                <a href={settings.facebook} target="_blank" rel="noopener noreferrer"
                   className="w-10 h-10 bg-surface border border-border rounded-none flex items-center justify-center hover:bg-tag hover:border-border transition-colors">
                  <Facebook className="w-4 h-4 text-text-secondary" />
                </a>
              )}
              {settings?.instagram && (
                <a href={settings.instagram} target="_blank" rel="noopener noreferrer"
                   className="w-10 h-10 bg-surface border border-border rounded-none flex items-center justify-center hover:bg-tag hover:border-border transition-colors">
                  <Instagram className="w-4 h-4 text-text-secondary" />
                </a>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            {STATS.map(({ icon: Icon, value, label }) => (
              <div key={label} className="card p-6 text-center hover:shadow-estate transition-shadow duration-300">
                <div className="w-12 h-12 bg-tag rounded-none flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <div className="font-heading text-3xl font-bold text-text-primary mb-1">{value}</div>
                <div className="text-sm text-text-secondary">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
