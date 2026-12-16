import type { MetadataRoute } from 'next'
import { siteConfig } from '@/site.config'

const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'PerplexityBot', 'Google-Extended', 'ClaudeBot']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin', '/api'] },
      ...AI_BOTS.map((userAgent) => ({ userAgent, allow: '/', disallow: ['/admin', '/api'] })),
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  }
}
