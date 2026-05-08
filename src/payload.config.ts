import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import type { TaskConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { coldbrewAdapter } from '@coldbrew/db-coldbrew'
import { coldbrewEmailAdapter } from '@coldbrew/email-coldbrew'
import { coldbrewJobsAccessConfig } from '@coldbrew/jobs-coldbrew'
import { coldbrewStorage } from '@coldbrew/storage-coldbrew'

import { AppAdminUsers } from './collections/AppAdminUsers'
import { Categories } from './collections/Categories'
import { Todos } from './collections/Todos'
import { PAYLOAD_ADMIN_RESET_ROUTE, PAYLOAD_ADMIN_ROUTE } from './lib/payload-routes'
import { runDueTodosCheck } from './jobs/checkDueTodos'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  auth: {
    // Required: cookie-first auth for reverse proxy and iframe compatibility
    jwtOrder: ['cookie', 'JWT', 'Bearer'],
  },
  admin: {
    user: AppAdminUsers.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    routes: {
      reset: PAYLOAD_ADMIN_RESET_ROUTE,
    },
  },
  collections: [
    AppAdminUsers,
    Categories,
    Todos,
  ],
  jobs: {
    tasks: [
      {
        slug: 'checkDueTodos',
        outputSchema: [
          { name: 'sent', type: 'number', required: true },
        ],
        schedule: [{ cron: '45 19 * * *', queue: 'reminders' }],
        retries: 2,
        handler: runDueTodosCheck,
      } as unknown as TaskConfig<'checkDueTodos'>,
    ],
    ...coldbrewJobsAccessConfig,
  },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: coldbrewAdapter(),
  email: coldbrewEmailAdapter(),
  sharp,
  routes: {
    admin: PAYLOAD_ADMIN_ROUTE,
  },
  plugins: [
    coldbrewStorage({
      collections: {
        /* Add your collections here
           who wants to use storage service
        */
      },
    }),
  ],
})
