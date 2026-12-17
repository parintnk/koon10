import type { CollectionConfig } from 'payload'
import { isAdminOrEditor } from '../access'
import { revalidateHooks } from './revalidate'

const webp = { format: 'webp', options: { quality: 80 } } as const

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  // covers and inline images live inside posts and case studies: a new alt or file must reach those pages
  hooks: revalidateHooks('posts', 'case-studies'),
  fields: [{ name: 'alt', type: 'text', required: true, localized: true }],
  upload: {
    // absolute in Docker (volume at /app/media); default relative dir in dev
    ...(process.env.MEDIA_DIR ? { staticDir: process.env.MEDIA_DIR } : {}),
    mimeTypes: ['image/*'],
    formatOptions: webp,
    imageSizes: [480, 960, 1440, 1920].map((width) => ({
      name: `w${width}`,
      width, // no withoutEnlargement: unset makes Payload skip sizes larger than the original
      formatOptions: webp,
    })),
  },
}
