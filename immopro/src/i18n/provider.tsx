'use client'

import { NextIntlClientProvider } from 'next-intl'
import { useEffect, useState } from 'react'
import fr from '@/i18n/locales/fr'
import en from '@/i18n/locales/en'
import ar from '@/i18n/locales/ar'

const messages = { fr, en, ar }

function getLocaleFromCookie(): string {
  if (typeof document === 'undefined') return 'fr'
  const match = document.cookie.match(/(?:^|;\s*)locale=(\w+)/)
  return match ? match[1] : 'fr'
}

export default function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState('fr')

  useEffect(() => {
    setLocale(getLocaleFromCookie())
  }, [])

  useEffect(() => {
    const handler = () => setLocale(getLocaleFromCookie())
    window.addEventListener('locale-changed', handler)
    return () => window.removeEventListener('locale-changed', handler)
  }, [])

  return (
    <NextIntlClientProvider locale={locale} timeZone="Africa/Algiers" messages={messages[locale as keyof typeof messages] || messages.fr}>
      {children}
    </NextIntlClientProvider>
  )
}
