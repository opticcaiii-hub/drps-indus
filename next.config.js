/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          // Prevent clickjacking
          { key: 'X-Frame-Options',        value: 'DENY' },
          // Stop MIME sniffing
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // Force HTTPS
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          // Referrer policy
          { key: 'Referrer-Policy',        value: 'strict-origin-when-cross-origin' },
          // Permissions policy — disable camera, mic, geolocation
          { key: 'Permissions-Policy',     value: 'camera=(), microphone=(), geolocation=()' },
          // Content Security Policy — restrict script/style origins
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob:",
              "connect-src 'self'",
              "frame-ancestors 'none'",
            ].join('; '),
          },
          // Hide server info
          { key: 'X-Powered-By', value: '' },
        ],
      },
      // API routes: no caching, CORS restricted to same origin
      {
        source: '/api/(.*)',
        headers: [
          { key: 'Cache-Control',              value: 'no-store, no-cache, must-revalidate' },
          { key: 'Access-Control-Allow-Origin', value: process.env.NEXT_PUBLIC_SITE_URL ?? '' },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
