import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable experimental features for better performance
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },

  // Image optimization
  images: {
    formats: ['image/webp', 'image/avif'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ndotovhaihcfvwintgpc.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },

  // Compression
  compress: true,

  // Ensure proper routing for Vercel deployment
  trailingSlash: false,

  // Enable static optimization
  staticPageGenerationTimeout: 1000,

  // Ensure proper build output
  distDir: '.next',

  async redirects() {
    return [
      {
        source: '/blog',
        destination: '/',
        permanent: true,
      },
      {
        source: '/artha-bench-landing',
        destination: '/artha-bench-landing/index.html',
        permanent: false,
      },
      {
        source: '/pages/code-lattice-paper.html',
        destination: '/blogs/code-lattice-paper',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
