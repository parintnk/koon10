import { getDictionary } from '@/i18n/dictionaries'
import { siteConfig } from '@/site.config'
import { STATIC_PATHS } from '@/i18n/pages'
import { localizePath } from '@/i18n/routing'

export const dynamic = 'force-static'

export async function GET() {
  const th = await getDictionary('th')
  const { url } = siteConfig
  const body = [
    `# ${siteConfig.name}`,
    '',
    `> ${th.meta.description}`,
    '',
    '## Services',
    ...th.services.items.map((s) => `- ${s.t}: ${s.d}`),
    '',
    '## Pages',
    ...STATIC_PATHS.map((p) => `- ${url}${p === '/' ? '/' : p} (English: ${url}${localizePath(p, 'en')})`),
    '',
    '## Contact',
    `- Email: ${siteConfig.contacts.email}`,
    `- LINE: ${siteConfig.contacts.lineUrl}`,
  ].join('\n')
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
