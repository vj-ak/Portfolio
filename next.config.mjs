/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  reactStrictMode: true,
  images: {
    // Static export cannot use the default Image Optimization API.
    unoptimized: true,
  },
};

export default nextConfig;
