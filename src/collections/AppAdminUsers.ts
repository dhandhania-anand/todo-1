import type { CollectionConfig } from 'payload'

import { createAppAdminForgotPasswordEmailHTML } from '../lib/coldbrew-auth-email'

export const AppAdminUsers: CollectionConfig = {
  slug: 'app-admin-users',
  auth: {
    forgotPassword: {
      generateEmailHTML: createAppAdminForgotPasswordEmailHTML,
    },
  },
  admin: {
    useAsTitle: 'email',
  },
  fields: [],
}
