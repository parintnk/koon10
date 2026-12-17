import { beforeAll, describe, expect, it, vi } from 'vitest'
import type { Payload } from 'payload'

vi.mock('next/headers', () => ({ headers: async () => new Headers({ referer: 'http://localhost/services/seo', 'x-forwarded-for': '7.7.7.7' }) }))

import { getTestPayload, resetCollections } from './setup'
import { submitLead } from '@/app/(frontend)/actions/submitLead'

let payload: Payload
beforeAll(async () => {
  payload = await getTestPayload()
})

describe('submitLead', () => {
  it('a post without startedAt (not rendered by us) is answered like success and stores nothing', async () => {
    await resetCollections(payload, ['leads'])
    const fd = new FormData()
    for (const [k, v] of Object.entries({ name: 'Bot', email: 'bot@k10.test', service: 'seo', consent: 'on', locale: 'en' })) fd.set(k, v)
    expect(await submitLead({ status: 'idle' }, fd)).toEqual({ status: 'ok', service: 'seo', locale: 'en' })
    expect((await payload.count({ collection: 'leads' })).totalDocs).toBe(0)
  })
})
