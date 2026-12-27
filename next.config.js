import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveApiOrigin } from './lib/api-origin.mjs';
import { resolveSiteOrigin } from './lib/site-origin.mjs';

/** @type {import('next').NextConfig} */
// Windows/macOS often resolve `localhost` to ::1 while the API binds IPv4-only,
// which makes every proxied call fail with ECONNREFUSED. Use the literal IPv4
// loopback address by default; override with API_ORIGIN when needed.
// NOTE: never use process.env.PORT here — that is the *website* port on most hosts,
// and proxying to yourself produces an endless loop (socket hang up).
const origin = resolveApiOrigin();
resolveSiteOrigin(); // Fail early rather than build with an incorrect public site URL.

const nextConfig = {
  reactStrictMode: true,
  // JWE/base64/JSON escaping adds overhead; API still enforces the original decrypted-body limits.
  experimental: { middlewareClientMaxBodySize: '20mb' },
  outputFileTracingRoot: dirname(fileURLToPath(import.meta.url)),
  async headers() {
    const shared = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ...(process.env.NODE_ENV === 'production' ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000' }] : [])
    ];
    return [
      { source: '/:path*', headers: shared },
      // Public hosted forms intentionally remain embeddable.
      ...['/dashboard/:path*', '/signin', '/signup', '/invite', '/reset-password', '/forgot-password', '/verify-email'].map(source => ({
        source, headers: [{ key: 'X-Frame-Options', value: 'DENY' }, { key: 'Cache-Control', value: 'no-store' }]
      }))
    ];
  },
  async rewrites() {
    return [
      { source: '/u/:path*', destination: `${origin}/u/:path*` },
      { source: '/t/:path*', destination: `${origin}/t/:path*` },
      { source: '/api/:path*', destination: `${origin}/api/:path*` }
    ];
  },
  async redirects() {
    return [
      { source: '/dashboard/billing', destination: '/dashboard/subscriptions', permanent: false },
      // Legacy/marketing links (and any Stripe return URL from an older deploy)
      { source: '/billing', destination: '/dashboard/subscriptions', permanent: false },
      { source: '/billing/:path*', destination: '/dashboard/subscriptions', permanent: false },
      { source: '/checkout', destination: '/dashboard/subscriptions?checkout=1', permanent: false },
      { source: '/inbox', destination: '/dashboard', permanent: false },
      { source: '/tracking', destination: '/dashboard/campaigns', permanent: false }
    ];
  }
};
export default nextConfig;
