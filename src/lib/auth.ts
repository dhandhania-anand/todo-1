import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@/payload.config'

export async function getAuth() {
  const payload = await getPayload({ config })

  let user = null

  try {
    const headersList = await headers()
    const result = await payload.auth({ headers: headersList })
    user = result.user || null
  } catch {
    user = null
  }

  return { payload, user }
}
