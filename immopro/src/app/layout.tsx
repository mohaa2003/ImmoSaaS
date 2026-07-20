// src/app/layout.tsx
import type { Metadata } from 'next'
import { Cormorant_Garamond, Jost } from 'next/font/google'
import './globals.css'
import I18nProvider from '@/i18n/provider'
import LocaleSync from '@/components/layout/LocaleSync'
import Providers from '@/components/layout/Providers'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
})

const jost = Jost({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-jost',
  display: 'swap',
})

export const metadata: Metadata = {
  title: { default: 'ImmoPro – Agence Immobilière', template: '%s | ImmoPro' },
  description: 'Trouvez votre bien immobilier idéal en Algérie. Vente et location d\'appartements, villas, locaux commerciaux.',
  keywords: ['immobilier', 'algérie', 'vente', 'location', 'villa', 'appartement'],
  openGraph: {
    type: 'website',
    locale: 'fr_DZ',
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: 'ImmoPro',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" dir="ltr" suppressHydrationWarning className={`${cormorant.variable} ${jost.variable}`}>
      <body className="font-sans antialiased">
        <Providers>
          <I18nProvider>
            <LocaleSync />
            {children}
          </I18nProvider>
        </Providers>
      </body>
    </html>
  )
}
