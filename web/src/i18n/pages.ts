export const SERVICES = ['web-design', 'seo', 'aeo'] as const
export type Service = (typeof SERVICES)[number]

/** Every page that exists at the same path in both locales: sitemap, llms.txt, e2e sweep, Lighthouse. */
export const STATIC_PATHS: string[] = [
  '/', ...SERVICES.map((s) => `/services/${s}`), '/pricing', '/about', '/contact', '/work', '/blog', '/privacy',
]
