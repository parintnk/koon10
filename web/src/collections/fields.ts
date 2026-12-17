import type { Field } from 'payload'
import { HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'

import { isSlug, SLUG_MAX } from '@/lib/slug'

export const slugField = (localized: boolean): Field => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  maxLength: SLUG_MAX,
  localized,
  admin: { position: 'sidebar', description: 'a-z, 0-9, ภาษาไทย, ขีดกลาง เช่น seo-คืออะไร' },
  validate: (v: unknown) => (typeof v === 'string' && isSlug(v) ? true : `slug: a-z 0-9 ไทย และ - เท่านั้น, ไม่เกิน ${SLUG_MAX} ตัว`),
})

/** Body editor: the page owns the h1, so headings start at h2. */
export const bodyEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures.filter((f) => f.key !== 'heading'),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
  ],
})

export const seoGroup: Field = {
  name: 'seo',
  type: 'group',
  fields: [
    { name: 'metaTitle', type: 'text', localized: true, maxLength: 70 },
    { name: 'metaDescription', type: 'textarea', localized: true, maxLength: 170 },
    { name: 'ogImage', type: 'upload', relationTo: 'media' },
  ],
}
