import { withPayload } from '@payloadcms/next/withPayload'

const nextConfig = {
  // Produce standalone output for Docker deployment
  output: 'standalone',
  // Disable Next.js built-in TypeScript checking (we use tsgo instead)
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    // Enable filesystem caching for `next dev`
    turbopackFileSystemCacheForDev: true,
    // Enable filesystem caching for `next build`
    turbopackFileSystemCacheForBuild: true,
  },
    images: {
    localPatterns: [
      {
        pathname: '/**',
      },
    ],
  },
}

// Disable telemetry
process.env.NEXT_TELEMETRY_DISABLED = '1'

export default withPayload(nextConfig, { devBundleServerPackages: false })
