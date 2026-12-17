import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Payload } from 'payload'

const revalidateTag = vi.hoisted(() => vi.fn())
vi.mock('next/cache', async (orig) => ({ ...(await orig<object>()), revalidateTag }))

import { getTestPayload, resetCollections } from './setup'
import { down as foundationsDown } from '@/migrations/20261216_105710_foundations'

let payload: Payload
beforeAll(async () => {
  payload = await getTestPayload()
})

describe('media edits reach the pages that show them', () => {
  beforeEach(() => revalidateTag.mockClear())
  it('changing alt expires posts and case studies', async () => {
    await resetCollections(payload, ['media'])
    const m = await payload.create({ collection: 'media', data: { alt: 'a' }, filePath: 'public/og-default.webp' })
    revalidateTag.mockClear()
    await payload.update({ collection: 'media', id: m.id, data: { alt: 'b' } })
    const tags = revalidateTag.mock.calls.map((c) => c[0])
    expect(tags).toContain('posts')
    expect(tags).toContain('case-studies')
  })
})

describe('the last admin stays an admin', () => {
  it('cannot be demoted or deleted; with a second admin, demoting works', async () => {
    await resetCollections(payload, ['users'])
    const a = await payload.create({ collection: 'users', data: { email: 'a@k10.test', password: 'pw-123456', role: 'admin' } })
    await expect(payload.update({ collection: 'users', id: a.id, data: { role: 'editor' } })).rejects.toThrow()
    await expect(payload.delete({ collection: 'users', id: a.id })).rejects.toThrow()
    expect((await payload.findByID({ collection: 'users', id: a.id })).role).toBe('admin')
    await payload.create({ collection: 'users', data: { email: 'b@k10.test', password: 'pw-123456', role: 'admin' } })
    expect((await payload.update({ collection: 'users', id: a.id, data: { role: 'editor' } })).role).toBe('editor')
  })
})

describe('foundations migration', () => {
  it('down refuses before touching the database', async () => {
    const execute = vi.fn()
    await expect(foundationsDown({ db: { execute } } as never)).rejects.toThrow(/irreversible/)
    expect(execute).not.toHaveBeenCalled()
  })
})
