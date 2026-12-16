import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { isLocale, locales } from '@/i18n/config'
import { JsonLd } from '@/seo/JsonLd'
import { organizationJsonLd } from '@/seo/jsonld'

export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return (
    <html lang={locale}>
      <body>
        {children}
        <JsonLd data={organizationJsonLd(locale)} />
      </body>
    </html>
  )
}
