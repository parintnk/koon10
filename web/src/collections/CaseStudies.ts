import type { CollectionConfig } from 'payload'
import { isAdminOrEditor } from '../access'
import { bodyEditor, seoGroup, slugField } from './fields'
import { revalidateHooks } from './revalidate'

export const CaseStudies: CollectionConfig = {
  slug: 'case-studies',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'client', 'isPlaceholder'] },
  access: { read: () => true, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdminOrEditor },
  hooks: revalidateHooks('case-studies'),
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'client', type: 'text', required: true },
    slugField(false),
    {
      name: 'isPlaceholder',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar', description: 'ติ๊กไว้ = ตัวอย่าง ไม่แสดงบนเว็บจริง' },
    },
    { name: 'industry', type: 'text', localized: true },
    { name: 'services', type: 'select', hasMany: true, options: ['web-design', 'seo', 'aeo'] },
    { name: 'challenge', type: 'textarea', localized: true },
    { name: 'approach', type: 'richText', localized: true, editor: bodyEditor },
    {
      name: 'results',
      type: 'array',
      localized: true,
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
        { name: 'period', type: 'text' },
      ],
    },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
    {
      name: 'testimonial',
      type: 'group',
      fields: [
        { name: 'quote', type: 'textarea', localized: true },
        { name: 'name', type: 'text' },
        { name: 'role', type: 'text', localized: true },
      ],
    },
    seoGroup,
  ],
}
