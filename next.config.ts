import type { NextConfig } from 'next';

// The dev server refuses requests from origins other than the hostname it was
// started with, which is what stops a phone on the LAN from loading the client
// assets. The address belongs in the environment, not in this file.
// Loopback is always allowed: the server is bound to 0.0.0.0 for LAN testing, and
// without these entries a visitor typing 127.0.0.1 gets a page whose scripts never run.
// Splitting first matters: spreading the raw string would feed one character
// per entry into the list and leave the real host unlisted.
const allowedDevOrigins = [
  'localhost',
  '127.0.0.1',
  ...(process.env.NEXT_DEV_ORIGINS ?? '').split(','),
]
  .map((origin) => origin.trim())
  .filter(Boolean)
  .filter((origin, index, all) => all.indexOf(origin) === index);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  allowedDevOrigins,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    }];
  },
  // Photographs are served from the pre-generated jpg/webp/avif variant set in
  // public/images through <picture>, so the runtime image optimiser is not used.
  images: { unoptimized: true },
  // A lockfile exists in the user's home directory, which would otherwise be mistaken
  // for the workspace root when tracing output files.
  outputFileTracingRoot: process.cwd(),
  // Lets a production build write to a separate directory so it never overwrites the
  // build output of a dev server that is running in the same checkout.
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
};

export default nextConfig;
