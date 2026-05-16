// src/i18n/request.ts
import { getRequestConfig } from 'next-intl/server'
import { cookies, headers } from 'next/headers'

export default getRequestConfig(async () => {
  const cookieStore = cookies()
  const headersList = headers()

  // Check cookie first, then Accept-Language header, then default to 'fr'
  let locale = cookieStore.get('locale')?.value

  if (!locale) {
    const acceptLanguage = headersList.get('accept-language') || ''
    if (acceptLanguage.startsWith('ar')) locale = 'ar'
    else if (acceptLanguage.startsWith('en')) locale = 'en'
    else locale = 'fr'
  }

  if (!['fr', 'ar', 'en'].includes(locale)) locale = 'fr'

  const messages = (await import(`./locales/${locale}/index.ts`)).default

  return {
    locale,
    messages,
  }
})
