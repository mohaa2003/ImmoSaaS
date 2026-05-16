// src/components/layout/Footer.tsx
import Link from 'next/link'
import { Phone, Mail, MapPin, Facebook, Instagram, Heart } from 'lucide-react'

interface Props {
  settings?: Record<string, string>
}

export default function Footer({ settings }: Props) {
  const agencyName = settings?.agency_name || 'ImmoPro'

  return (
    <footer className="bg-neutral-950 text-white">
      <div className="container-main py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">IP</span>
              </div>
              <span className="font-display font-bold text-xl">{agencyName}</span>
            </div>
            <p className="text-neutral-400 leading-relaxed mb-6 max-w-xs">
              Votre agence immobilière de confiance en Algérie. Vente, location et conseil immobilier.
            </p>
            <div className="flex gap-3">
              {settings?.agency_facebook && (
                <a href={settings.agency_facebook} target="_blank" rel="noopener noreferrer"
                   className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-colors">
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {settings?.agency_instagram && (
                <a href={settings.agency_instagram} target="_blank" rel="noopener noreferrer"
                   className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-colors">
                  <Instagram className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Navigation</h3>
            <ul className="space-y-2.5">
              {[
                { href: '#home', label: 'Accueil' },
                { href: '#not-found', label: 'Pas trouvé ?' },
                { href: '#about', label: 'À propos' },
                { href: '#testimonials', label: 'Témoignages' },
              ].map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-neutral-400 hover:text-white transition-colors text-sm">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Contact</h3>
            <ul className="space-y-3">
              {settings?.agency_phone && (
                <li>
                  <a href={`tel:${settings.agency_phone}`}
                     className="flex items-center gap-2.5 text-neutral-400 hover:text-white transition-colors text-sm">
                    <Phone className="w-4 h-4 flex-shrink-0" />
                    {settings.agency_phone}
                  </a>
                </li>
              )}
              {settings?.agency_email && (
                <li>
                  <a href={`mailto:${settings.agency_email}`}
                     className="flex items-center gap-2.5 text-neutral-400 hover:text-white transition-colors text-sm">
                    <Mail className="w-4 h-4 flex-shrink-0" />
                    {settings.agency_email}
                  </a>
                </li>
              )}
              {settings?.agency_address && (
                <li className="flex items-start gap-2.5 text-neutral-400 text-sm">
                  <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  {settings.agency_address}
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-main py-5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-neutral-500 text-sm">
            © {new Date().getFullYear()} {agencyName}. Tous droits réservés.
          </p>
          <p className="text-neutral-600 text-xs flex items-center gap-1">
            Fait avec <Heart className="w-3 h-3 text-red-400 fill-red-400" /> en Algérie
          </p>
        </div>
      </div>
    </footer>
  )
}
