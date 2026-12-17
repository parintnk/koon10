import { beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { getTestPayload, resetCollections } from './setup'

let payload: Payload
beforeAll(async () => {
  payload = await getTestPayload()
})

describe('users', () => {
  it('first user becomes admin, later users default to editor', async () => {
    await resetCollections(payload, ['users'])
    const a = await payload.create({ collection: 'users', data: { email: 'a@k10.test', password: 'pw-123456', role: 'editor' } })
    const b = await payload.create({ collection: 'users', data: { email: 'b@k10.test', password: 'pw-123456', role: 'editor' } })
    expect([a.role, b.role]).toEqual(['admin', 'editor'])
  })
  it('an editor cannot promote itself', async () => {
    const ed = (await payload.find({ collection: 'users', where: { email: { equals: 'b@k10.test' } } })).docs[0]
    await payload.update({ collection: 'users', id: ed.id, data: { role: 'admin' }, overrideAccess: false, user: ed }).catch(() => {})
    const after = await payload.findByID({ collection: 'users', id: ed.id })
    expect(after.role).toBe('editor')
  })
  it('an editor cannot create users', async () => {
    const ed = (await payload.find({ collection: 'users', where: { email: { equals: 'b@k10.test' } } })).docs[0]
    await expect(
      payload.create({ collection: 'users', data: { email: 'c@k10.test', password: 'pw-123456', role: 'editor' }, overrideAccess: false, user: ed }),
    ).rejects.toThrow()
  })
})

describe('media', () => {
  it('alt is localised and required', () => {
    const field = payload.collections.media.config.fields.find((f) => 'name' in f && f.name === 'alt')!
    expect(field).toMatchObject({ required: true, localized: true })
  })
  it('stores webp renditions without upscaling', async () => {
    await resetCollections(payload, ['media'])
    const doc = await payload.create({ collection: 'media', data: { alt: 'test' }, filePath: 'public/og-default.webp', context: { disableRevalidate: true } })
    expect(doc.mimeType).toBe('image/webp')
    const widths = Object.values(doc.sizes ?? {}).map((s) => s?.width).filter(Boolean).sort((x, y) => x! - y!)
    expect(widths).toEqual([480, 960])
  })
  it('localisation is th/en without fallback', () => {
    expect(payload.config.localization).toMatchObject({ defaultLocale: 'th', fallback: false })
    expect((payload.config.localization as { localeCodes: string[] }).localeCodes).toEqual(['th', 'en'])
  })
})
