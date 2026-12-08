import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // no "X-Powered-By: Next.js" header on every response
  poweredByHeader: false,

  images: {
    // next/image offers every screenshot and photo at the width it is shown, as AVIF where the
    // browser takes it and WebP otherwise. On Vercel each size is made once and cached at the edge.
    formats: ['image/avif', 'image/webp'],
  },
};

export default nextConfig;
