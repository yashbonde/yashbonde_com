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
      // Images moved to R2; old addresses may still be linked from elsewhere.
      {
        source: '/pages/:image(code-lattice-cover\\.webp|constitution-cover\\.webp|barto-sutton-cover\\.webp|code-lattice-[\\w-]+\\.svg)',
        destination: 'https://data.yashbonde.com/website/images/:image',
        permanent: true,
      },
      {
        source: '/pages/:folder(code-lattice|neural-automata)/:image',
        destination: 'https://data.yashbonde.com/website/images/:folder/:image',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
