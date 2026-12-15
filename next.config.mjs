/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  trailingSlash: true,
  reactStrictMode: true,
  // Native modules must not be bundled by the server compiler.
  serverExternalPackages: ['better-sqlite3', '@node-rs/argon2', 'sharp'],
  images: {
    // Resized per device on first request by sharp (copied into the Docker image), then cached.
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  // Pages render per request, so Next would stream metadata into <body> for ordinary browsers.
  // Resolving it first (one SQLite read) keeps the title, description and Open Graph tags in <head>
  // for every visitor and tool, not only the crawlers on Next's list.
  htmlLimitedBots: /.*/,
  experimental: {
    // Media uploads post the file to a server action; leave room above the 15 MB per-file cap.
    serverActions: { bodySizeLimit: '16mb' },
  },
  async redirects() {
    return [
      { source: '/blogs',        destination: '/writing/',       permanent: true },
      { source: '/blogs/:slug*', destination: '/writing/:slug*', permanent: true },
      { source: '/caf',          destination: '/',               permanent: true },
      { source: '/caf/:path*',   destination: '/',               permanent: true },
      { source: '/parking.php',  destination: '/',               permanent: true },
      // The Studio renamed Blogs to Articles; keep old admin bookmarks working.
      { source: '/admin/blogs',         destination: '/admin/articles/',        permanent: false },
      { source: '/admin/blogs/:path*',  destination: '/admin/articles/:path*',  permanent: false },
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
    // Public pages are rendered per request (CMS edits, scheduled posts and timed announcements
    // show at once), so browsers revalidate them every time. Next's default adds `no-store`, which
    // also bars them from the back/forward cache; Next keeps a Cache-Control header set here.
    const pageCache = [{ key: 'Cache-Control', value: 'private, no-cache, max-age=0, must-revalidate' }];
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/', headers: pageCache },
      { source: '/work/:path*', headers: pageCache },
      { source: '/writing/:path*', headers: pageCache },
      {
        source: '/admin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
};

export default nextConfig;
