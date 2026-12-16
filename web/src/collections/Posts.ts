import type { CollectionConfig } from 'payload'
import { isAdminOrEditor } from '../access'
import { bodyEditor, seoGroup, slugField } from './fields'
import { revalidateHooks } from './revalidate'

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', 'publishedAt', '_status'] },
  versions: { drafts: true },
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: revalidateHooks('posts'),
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    slugField(true),
    { name: 'excerpt', type: 'textarea', required: true, localized: true, maxLength: 300 },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'body', type: 'richText', localized: true, editor: bodyEditor },
    {
      name: 'faq',
      type: 'array',
      localized: true,
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'textarea', required: true },
      ],
    },
    seoGroup,
    { name: 'author', type: 'text', localized: true, admin: { position: 'sidebar', description: 'ว่างไว้ = ทีม Koon10' } },
    { name: 'publishedAt', type: 'date', required: true, admin: { position: 'sidebar' } },
    { name: 'category', type: 'select', options: ['seo', 'aeo', 'web-design', 'news'], admin: { position: 'sidebar' } },
    { name: 'tags', type: 'text', hasMany: true, admin: { position: 'sidebar' } },
  ],
}
