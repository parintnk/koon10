import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  // absolute in Docker (volume at /app/media); default relative dir in dev
  upload: process.env.MEDIA_DIR ? { staticDir: process.env.MEDIA_DIR } : true,
}
