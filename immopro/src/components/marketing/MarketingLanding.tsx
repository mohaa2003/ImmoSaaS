// src/components/marketing/MarketingLanding.tsx
import Link from 'next/link'
import {
  Building2,
  Globe,
  CalendarClock,
  LayoutDashboard,
  Palette,
  Languages,
  BarChart3,
  ShieldCheck,
  ArrowRight,
  Check,
} from 'lucide-react'

const FEATURES = [
  {
    icon: Globe,
    title: 'Site vitrine par agence',
    description: 'Chaque agence dispose de son propre sous-domaine (votre-agence.immoprodz.com) et de son portail immobilier complet.',
  },
  {
    icon: LayoutDashboard,
    title: 'Gestion complète',
    description: 'Biens, catégories, propriétaires, clients, commandes, demandes, ventes et commissions — tout au même endroit.',
  },
  {
    icon: CalendarClock,
    title: 'Essai gratuit 14 jours',
    description: 'Créez votre agence et testez toutes les fonctionnalités pendant 14 jours, sans engagement.',
  },
  {
    icon: Palette,
    title: 'Personnalisation',
    description: 'Nom, logo et couleur de marque propres à votre agence sur tout le portail public.',
  },
  {
    icon: Languages,
    title: 'Multilingue',
    description: 'Site public trilingue : français, arabe et anglais, avec support RTL intégré.',
  },
  {
    icon: BarChart3,
    title: 'Statistiques & notifications',
    description: 'Tableaux de bord, statistiques de ventes, notifications et suivi des demandes en temps réel.',
  },
]

const STEPS = [
  { num: '1', title: 'Créez votre agence', text: 'Inscrivez-vous avec votre email et choisissez le nom de votre agence.' },
  { num: '2', title: 'Ajoutez vos biens', text: 'Importez vos annonces, photos et caractéristiques en quelques minutes.' },
  { num: '3', title: 'Partagez votre lien', text: 'Publiez votre portail sur votre propre sous-domaine et gérez vos demandes.' },
]

export default function MarketingLanding() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-neutral-100">
        <div className="container-main flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-lg text-neutral-900">ImmoPro SaaS</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/auth/signin" className="btn-ghost">
              Se connecter
            </Link>
            <Link href="/auth/signup" className="btn-primary">
              Essai gratuit
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-b from-brand-50/50 to-white">
        <div className="container-main py-20 lg:py-28 text-center">
          <div className="inline-flex items-center gap-2 badge-green mb-6">
            <ShieldCheck className="w-3.5 h-3.5" />
            Plateforme immobilière multi-agences
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-neutral-900 max-w-4xl mx-auto leading-tight">
            Votre agence immobilière,
            <span className="text-brand-600"> en ligne en quelques minutes</span>
          </h1>
          <p className="text-lg text-neutral-500 max-w-2xl mx-auto mt-6">
            ImmoPro SaaS donne à chaque agence son propre site immobilier complet,
            multilingue et personnalisable — avec gestion des biens, clients, ventes
            et commissions.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
            <Link href="/auth/signup" className="btn-primary text-base px-7 py-3">
              Démarrer mon essai gratuit <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/auth/signin" className="btn-secondary text-base px-7 py-3">
              J&apos;ai déjà un compte
            </Link>
          </div>
          <p className="text-sm text-neutral-400 mt-4">Sans carte bancaire · Sous-domaine inclus</p>
        </div>
      </section>

      {/* Features */}
      <section className="container-main py-20">
        <div className="text-center mb-12">
          <h2 className="section-title">Tout ce qu&apos;il faut pour gérer votre agence</h2>
          <p className="section-subtitle">Un outil complet, pensé pour les agences immobilières algériennes.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-6">
              <div className="w-11 h-11 bg-brand-50 text-brand-600 rounded-lg flex items-center justify-center mb-4">
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-neutral-900 mb-2">{f.title}</h3>
              <p className="text-sm text-neutral-500 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-neutral-50 border-y border-neutral-100">
        <div className="container-main py-20">
          <div className="text-center mb-12">
            <h2 className="section-title">Comment ça marche ?</h2>
            <p className="section-subtitle">Trois étapes pour lancer votre portail.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map((s) => (
              <div key={s.num} className="text-center">
                <div className="w-12 h-12 mx-auto bg-brand-600 text-white rounded-full flex items-center justify-center font-bold mb-4">
                  {s.num}
                </div>
                <h3 className="font-semibold text-neutral-900 mb-2">{s.title}</h3>
                <p className="text-sm text-neutral-500 max-w-xs mx-auto">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trial CTA */}
      <section className="container-main py-20">
        <div className="bg-neutral-900 rounded-2xl px-8 py-14 text-center text-white">
          <h2 className="font-display text-3xl sm:text-4xl font-bold">
            Lancez votre agence dès aujourd&apos;hui
          </h2>
          <p className="text-neutral-400 mt-4 max-w-xl mx-auto">
            14 jours d&apos;essai gratuit. Aucune carte bancaire requise. Votre sous-domaine
            est livré immédiatement.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
            <Link href="/auth/signup" className="btn-primary bg-brand-600 hover:bg-brand-500 text-base px-7 py-3">
              Créer mon agence gratuitement
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-100">
        <div className="container-main py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-brand-600 rounded flex items-center justify-center">
              <Building2 className="w-3 h-3 text-white" />
            </div>
            <span className="font-display font-semibold text-neutral-900">ImmoPro SaaS</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-neutral-500">
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-brand-600" /> Essai gratuit 14 jours
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-brand-600" /> Hébergé et sécurisé
            </span>
          </div>
          <p className="text-sm text-neutral-400">© {new Date().getFullYear()} ImmoPro SaaS</p>
        </div>
      </footer>
    </div>
  )
}
