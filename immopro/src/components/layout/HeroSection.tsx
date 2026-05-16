'use client'
// src/components/layout/HeroSection.tsx
import { useState } from 'react'
import { Search, MapPin, TrendingUp } from 'lucide-react'

export default function HeroSection() {
  const [search, setSearch] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const section = document.getElementById('estates-section')
    if (section) section.scrollIntoView({ behavior: 'smooth' })
    // Dispatch search event
    window.dispatchEvent(new CustomEvent('estate-search', { detail: { search } }))
  }

  return (
    <div className="relative min-h-[92vh] flex items-center overflow-hidden pt-16">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800" />
      
      {/* Decorative circles */}
      <div className="absolute top-20 right-10 w-96 h-96 bg-brand-700/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-gold-500/10 rounded-full blur-3xl" />
      <div className="absolute top-1/2 right-1/4 w-64 h-64 bg-brand-600/15 rounded-full blur-2xl" />

      {/* Pattern overlay */}
      <div 
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      <div className="container-main relative z-10 py-20">
        <div className="max-w-2xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white/90 px-4 py-1.5 rounded-full text-sm font-medium mb-6 fade-in">
            <TrendingUp className="w-3.5 h-3.5 text-gold-400" />
            <span>+500 biens disponibles en Algérie</span>
          </div>

          {/* Title */}
          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6 fade-in fade-in-delay-1">
            Trouvez votre{' '}
            <span className="block text-gold-400">bien idéal</span>
          </h1>

          <p className="text-white/70 text-lg sm:text-xl leading-relaxed mb-10 max-w-xl fade-in fade-in-delay-2">
            Des milliers de propriétés disponibles à la location et à la vente 
            à travers toute l&apos;Algérie.
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="fade-in fade-in-delay-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Ville, quartier, type de bien..."
                  className="w-full pl-11 pr-4 py-4 rounded-xl bg-white text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500/50 text-base shadow-lg"
                />
              </div>
              <button type="submit" className="btn-gold px-6 py-4 text-base rounded-xl shadow-lg">
                <Search className="w-5 h-5" />
                <span>Rechercher</span>
              </button>
            </div>
          </form>

          {/* Stats */}
          <div className="flex flex-wrap gap-8 mt-12 fade-in fade-in-delay-3">
            {[
              { value: '10+', label: 'Années d\'exp.' },
              { value: '500+', label: 'Biens vendus' },
              { value: '1000+', label: 'Clients satisfaits' },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="font-display text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-white/50 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom curve */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 80L1440 80L1440 40C1200 80 720 0 0 40L0 80Z" fill="white" />
        </svg>
      </div>
    </div>
  )
}
