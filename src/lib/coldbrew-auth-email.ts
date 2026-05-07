import { PAYLOAD_ADMIN_RESET_ROUTE, PAYLOAD_ADMIN_ROUTE } from './payload-routes'

type BuildPathOptions = {
  buildPath: (token: string) => string
}

type AuthEmailGeneratorInput = {
  token?: string | null
}

type RequiredTokenEmailHTMLGenerator = (input: AuthEmailGeneratorInput) => string
type OptionalTokenEmailHTMLGenerator = (input?: AuthEmailGeneratorInput) => string

type AuthEmailType = 'forgot-password' | 'verification'

type SerializeAuthEmailPayloadArgs = {
  path: string
  type: AuthEmailType
}

type AppAdminForgotPasswordEmailHTMLArgs = {
  token?: string
}

export function createVerificationEmailHTMLGenerator(
  options: BuildPathOptions,
): RequiredTokenEmailHTMLGenerator {
  return (input) => {
    const token = input.token
    if (!token) {
      throw new Error('Missing verification token')
    }

    return serializeAuthEmailPayload({
      type: 'verification',
      path: options.buildPath(token),
    })
  }
}

export function createForgotPasswordEmailHTMLGenerator(
  options: BuildPathOptions,
): OptionalTokenEmailHTMLGenerator {
  return (input) => {
    const token = input?.token
    if (!token) {
      throw new Error('Missing forgot-password token')
    }

    return serializeAuthEmailPayload({
      type: 'forgot-password',
      path: options.buildPath(token),
    })
  }
}

export function createAppAdminForgotPasswordEmailHTML(
  args?: AppAdminForgotPasswordEmailHTMLArgs,
): string {
  if (!args?.token) {
    throw new Error('Missing forgot-password token for AppAdminUsers email')
  }

  return serializeAuthEmailPayload({
    type: 'forgot-password',
    path: joinPath(PAYLOAD_ADMIN_ROUTE, `${PAYLOAD_ADMIN_RESET_ROUTE}/${encodeURIComponent(args.token)}`),
  })
}

function serializeAuthEmailPayload(args: SerializeAuthEmailPayloadArgs): string {
  const appUrl = requireAppUrl()
  const url = new URL(args.path, appUrl).toString()

  return JSON.stringify({
    __coldbrew: 'auth-email',
    type: args.type,
    url,
  })
}

function requireAppUrl(): string {
  const appUrl = process.env.APP_URL
  if (!appUrl) {
    throw new Error('Missing required environment variable: APP_URL')
  }
  return appUrl
}

function joinPath(basePath: string, nextPath: string): string {
  const normalizedBase = basePath === '/' ? '' : basePath.replace(/\/$/, '')
  const normalizedNext = nextPath.startsWith('/') ? nextPath : `/${nextPath}`
  return `${normalizedBase}${normalizedNext}`
}
