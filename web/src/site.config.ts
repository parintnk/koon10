export const siteConfig = {
  name: 'Koon10',
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, ''),
  contacts: {
    lineId: '@koon10',
    lineUrl: 'https://line.me/R/ti/p/@koon10',
    phone: '+66000000000',
    email: 'hello@koon10.com',
  },
  socials: [
    { label: 'Facebook', url: '#' },
    { label: 'LinkedIn', url: '#' },
    { label: 'Instagram', url: '#' },
  ] as { label: string; url: string }[],
  org: {
    legalName: 'Koon10',
    foundingYear: undefined as number | undefined,
    areaServed: ['TH'],
    logo: '/logo.png',
  },
  // ponytail: placeholder contacts until the owner sends real ones (Notion: Owner content)
  placeholders: ['lineId', 'phone', 'email', 'socials'],
}
