import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { Noto_Sans_Thai } from 'next/font/google'
import { isLocale, locales } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { JsonLd } from '@/seo/JsonLd'
import { organizationJsonLd } from '@/seo/jsonld'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ContactFab } from '@/components/layout/ContactFab'
import { Analytics } from '@/components/Analytics'
import { UtmCapture } from '@/components/leads/UtmCapture'
import '@/styles/global.css'

const noto = Noto_Sans_Thai({ subsets: ['thai', 'latin'], display: 'swap', variable: '--font-noto' })

export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dict = await getDictionary(locale)
  return (
    <html lang={locale} className={noto.variable}>
      <body>
        <Header dict={dict} locale={locale} />
        {children}
        <Footer dict={dict} locale={locale} />
        <ContactFab dict={dict} />
        <UtmCapture />
        <JsonLd data={organizationJsonLd(locale)} />
        <Analytics />
      </body>
    </html>
  )
}
