// src/app/layout.tsx
import type { Metadata } from 'next'
import { Playfair_Display, DM_Sans } from 'next/font/google'
import './globals.css'
import I18nProvider from '@/i18n/provider'
import LocaleSync from '@/components/layout/LocaleSync'
import Providers from '@/components/layout/Providers'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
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
  other: {
    'facebook-domain-verification': '63l7p6azsx937kcruljpzhnik6ldgj',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" dir="ltr" suppressHydrationWarning>
      <body className={`${playfair.variable} ${dmSans.variable} font-sans antialiased`}>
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
