// src/app/trial-expired/page.tsx
import Link from 'next/link'
import { Building2, CalendarX2, Mail } from 'lucide-react'

export default function TrialExpiredPage() {
  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-md text-center">
        <div className="w-14 h-14 mx-auto bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mb-6">
          <CalendarX2 className="w-7 h-7" />
        </div>
        <h1 className="font-display text-3xl font-bold text-neutral-900">
          Votre essai est terminé
        </h1>
        <p className="text-neutral-500 mt-3 leading-relaxed">
          Votre période d&apos;essai gratuit de 14 jours a expiré ou votre agence a été
          suspendue. Pour réactiver votre compte, contactez l&apos;équipe ImmoPro SaaS.
        </p>
        <div className="mt-6 flex flex-col items-center gap-3">
          <a
            href="mailto:contact@immopro.dz"
            className="btn-primary w-full justify-center"
          >
            <Mail className="w-4 h-4" />
            Contacter l&apos;équipe
          </a>
          <Link href="/" className="btn-ghost text-sm flex items-center gap-1.5">
            <Building2 className="w-4 h-4" />
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </div>
  )
}
