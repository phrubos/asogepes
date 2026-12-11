/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // QA builds (scripts/qa) use NEXT_DIST_DIR=.next-qa so they never clobber a running `next dev`
  distDir: process.env.NEXT_DIST_DIR || '.next',
  serverExternalPackages: [],
  // Two root layouts ((hu) and (en), ticket 025) need one app-wide 404: app/global-not-found.tsx
  experimental: { globalNotFound: true },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  // Baseline security headers (Modern Web Guidance: security, ticket 038). No full CSP: a nonce
  // for Next's inline scripts would turn the static pages dynamic.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
        ],
      },
    ]
  },
  // Suppress hydration mismatch warnings for browser extensions
  onDemandEntries: {
    maxInactiveAge: 25 * 1000,
    pagesBufferLength: 2,
  },
  // Handle hydration mismatches gracefully
  webpack: (config, { dev, isServer }) => {
    if (dev && !isServer) {
      config.optimization.splitChunks.cacheGroups = {
        ...config.optimization.splitChunks.cacheGroups,
        default: false,
        vendors: false,
      }
    }
    return config
  },
}

module.exports = nextConfig
