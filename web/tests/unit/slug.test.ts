import { describe, expect, it } from 'vitest'
import { validSlug } from '@/components/content/content'

describe('validSlug (guard before any CMS lookup)', () => {
  it('passes a real Thai or English slug, decoded', () => {
    expect(validSlug(encodeURIComponent('aeo-คืออะไร'))).toBe('aeo-คืออะไร')
    expect(validSlug('what-is-aeo')).toBe('what-is-aeo')
  })
  it('refuses junk, so it never reaches the lookup or the cache', () => {
    expect(validSlug('x'.repeat(10) + '%20' + 'y'.repeat(190))).toBeNull()
    expect(validSlug('Hello_World')).toBeNull()
    expect(validSlug('%E0%A4')).toBeNull() // malformed percent-encoding
    expect(validSlug('a'.repeat(201))).toBeNull() // longer than any real slug
  })
})

describe('slug field (CMS)', () => {
  it('refuses a slug longer than the site serves, so an editor cannot publish a page that 404s', async () => {
    const { slugField } = await import('@/collections/fields')
    const validate = (slugField(false) as { validate: (v: unknown) => true | string }).validate
    expect(validate('a'.repeat(200))).toBe(true)
    expect(validate('a'.repeat(201))).not.toBe(true)
    expect(slugField(false)).toMatchObject({ maxLength: 200 })
  })
})
