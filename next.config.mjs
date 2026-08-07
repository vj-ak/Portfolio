/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  trailingSlash: true,
  reactStrictMode: true,
  // Native modules must not be bundled by the server compiler.
  serverExternalPackages: ['better-sqlite3', '@node-rs/argon2', 'sharp'],
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: '/blogs',        destination: '/writing/',       permanent: true },
      { source: '/blogs/:slug*', destination: '/writing/:slug*', permanent: true },
      { source: '/caf',          destination: '/',               permanent: true },
      { source: '/caf/:path*',   destination: '/',               permanent: true },
      { source: '/parking.php',  destination: '/',               permanent: true },
    ];
  },
  async headers() {
    const securityHeaders = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-DNS-Prefetch-Control', value: 'on' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      {
        key: 'Strict-Transport-Security',
        value: 'max-age=63072000; includeSubDomains; preload',
      },
    ];
    return [
      { source: '/:path*', headers: securityHeaders },
      {
        source: '/admin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
};

export default nextConfig;
