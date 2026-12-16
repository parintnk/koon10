import { expect, test } from '@playwright/test'

// Review Focus 1: the public API can neither create nor read leads.
test.describe('leads public API', () => {
  test.skip(({ isMobile }) => isMobile, 'API check runs once')

  test('anonymous POST and GET are refused', async ({ request }) => {
    const post = await request.post('/api/leads', { data: { name: 'x', service: 'seo', consent: true } })
    expect([401, 403]).toContain(post.status())
    const get = await request.get('/api/leads')
    expect([401, 403]).toContain(get.status())
  })

  test('GraphQL createLead is refused', async ({ request }) => {
    const res = await request.post('/api/graphql', {
      data: { query: 'mutation { createLead(data: { name: "x", service: seo, consent: true }) { id } }' },
    })
    const body = await res.json()
    expect(body.errors?.length).toBeGreaterThan(0)
    expect(body.data?.createLead ?? null).toBeNull()
  })
})
