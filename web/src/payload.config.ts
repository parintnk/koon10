import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Leads } from './collections/Leads'
import { Posts } from './collections/Posts'
import { CaseStudies } from './collections/CaseStudies'
import { migrations } from './migrations'
import { assertSecret } from './lib/secret'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// the image is built without secrets; the check runs when the server starts
if (process.env.NEXT_PHASE !== 'phase-production-build') assertSecret(process.env.PAYLOAD_SECRET)

export default buildConfig({
  admin: {
    user: Users.slug,
    components: {
      beforeDashboard: ['/admin/LeadsDashboard#LeadsDashboard'],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media, Posts, CaseStudies, Leads],
  editor: lexicalEditor(),
  localization: {
    locales: ['th', 'en'],
    defaultLocale: 'th',
    fallback: false, // a page without its English version is not published in English
  },
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    prodMigrations: migrations, // production schema comes only from committed migrations, run at boot
  }),
  sharp,
  plugins: [],
})
