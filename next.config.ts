import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  allowedDevOrigins: ['192.168.0.136'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
