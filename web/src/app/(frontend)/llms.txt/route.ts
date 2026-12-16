import { getDictionary } from '@/i18n/dictionaries'
import { siteConfig } from '@/site.config'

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
    `- [หน้าแรก (ไทย)](${url}/)`,
    `- [Home (English)](${url}/en)`,
    '',
    '## Contact',
    `- Email: ${siteConfig.contacts.email}`,
    `- LINE: ${siteConfig.contacts.lineUrl}`,
  ].join('\n')
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
