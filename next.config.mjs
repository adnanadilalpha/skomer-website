const securityHeaders = [
  {key: 'X-Content-Type-Options', value: 'nosniff'},
  {key: 'X-Frame-Options', value: 'DENY'},
  {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
  {key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'},
  {key: 'Cross-Origin-Opener-Policy', value: 'same-origin'},
  {key: 'X-DNS-Prefetch-Control', value: 'off'}
]

export default {
  devIndicators: false,
  poweredByHeader: false,
  experimental: {cpus: 2},
  async headers() {
    return [
      {source: '/:path*', headers: securityHeaders},
      {source: '/api/:path*', headers: [
        {key: 'Cache-Control', value: 'no-store'},
        {key: 'X-Robots-Tag', value: 'noindex, nofollow'}
      ]},
      {source: '/assets/:path*', headers: [
        {key: 'Cache-Control', value: 'public, max-age=31536000, immutable'}
      ]}
    ]
  }
}
