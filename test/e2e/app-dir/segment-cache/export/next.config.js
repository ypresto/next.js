/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  output: 'export',
  experimental: {
    prefetchInlining: false,
  },
}

module.exports = nextConfig
