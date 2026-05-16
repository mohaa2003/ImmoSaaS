// src/components/layout/AboutSection.tsx
import { Phone, MapPin, Mail, Facebook, Instagram, Award, Home, Users, Star } from 'lucide-react'

interface Props {
  settings?: Record<string, string>
}

const STATS = [
  { icon: Award, value: '10+', label: 'Années d\'expérience' },
  { icon: Home, value: '500+', label: 'Biens vendus' },
  { icon: Users, value: '1000+', label: 'Clients satisfaits' },
  { icon: Star, value: '4.9', label: 'Note moyenne' },
]

export default function AboutSection({ settings }: Props) {
  return (
    <div className="py-20 bg-neutral-50">
      <div className="container-main">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <div>
            <span className="text-brand-600 text-sm font-semibold uppercase tracking-widest mb-3 block">
              À propos
            </span>
            <h2 className="section-title mb-4">
              Qui sommes-nous ?
            </h2>
            <p className="text-neutral-600 leading-relaxed mb-6">
              <strong className="text-brand-700">{settings?.agency_name || 'ImmoPro'}</strong> est une agence immobilière 
              professionnelle basée à Alger, spécialisée dans la vente et la location de biens immobiliers 
              résidentiels et commerciaux à travers toute l&apos;Algérie.
            </p>
            <p className="text-neutral-600 leading-relaxed mb-8">
              Avec plus de 10 ans d&apos;expérience sur le marché algérien, nous accompagnons nos clients 
              dans toutes leurs démarches immobilières avec professionnalisme, transparence et efficacité.
            </p>

            {/* Contact info */}
            <div className="space-y-3">
              {settings?.agency_phone && (
                <a
                  href={`https://wa.me/${settings.agency_whatsapp?.replace(/\s/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-neutral-700 hover:text-brand-600 transition-colors"
                >
                  <div className="w-9 h-9 bg-brand-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Phone className="w-4 h-4 text-brand-500" />
                  </div>
                  <span>{settings.agency_phone}</span>
                </a>
              )}
              {settings?.agency_email && (
                <a
                  href={`mailto:${settings.agency_email}`}
                  className="flex items-center gap-3 text-neutral-700 hover:text-brand-600 transition-colors"
                >
                  <div className="w-9 h-9 bg-brand-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Mail className="w-4 h-4 text-brand-500" />
                  </div>
                  <span>{settings.agency_email}</span>
                </a>
              )}
              {settings?.agency_address && (
                <div className="flex items-center gap-3 text-neutral-700">
                  <div className="w-9 h-9 bg-brand-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-4 h-4 text-brand-500" />
                  </div>
                  <span>{settings.agency_address}</span>
                </div>
              )}
            </div>

            {/* Social links */}
            <div className="flex gap-3 mt-6">
              {settings?.agency_facebook && (
                <a href={settings.agency_facebook} target="_blank" rel="noopener noreferrer"
                   className="w-10 h-10 bg-white border border-neutral-200 rounded-lg flex items-center justify-center hover:bg-brand-50 hover:border-brand-200 transition-colors">
                  <Facebook className="w-4 h-4 text-neutral-500" />
                </a>
              )}
              {settings?.agency_instagram && (
                <a href={settings.agency_instagram} target="_blank" rel="noopener noreferrer"
                   className="w-10 h-10 bg-white border border-neutral-200 rounded-lg flex items-center justify-center hover:bg-brand-50 hover:border-brand-200 transition-colors">
                  <Instagram className="w-4 h-4 text-neutral-500" />
                </a>
              )}
            </div>
          </div>

          {/* Right: Stats */}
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
