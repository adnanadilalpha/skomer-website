import {NextResponse} from 'next/server'
import {gtmId, siteUrl} from './lib/env'

function csp(nonce) {
  const isDev = process.env.NODE_ENV === 'development'
  const https = siteUrl().startsWith('https://')
  const tag = Boolean(gtmId())
  const script = [
    "'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    isDev ? "'unsafe-eval'" : '',
    tag ? 'https://www.googletagmanager.com' : ''
  ].filter(Boolean).join(' ')
  const connect = ["'self'", tag ? 'https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com' : ''].filter(Boolean).join(' ')
  const img = ["'self'", 'blob:', 'data:', tag ? 'https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://www.google.com' : ''].filter(Boolean).join(' ')
  const frame = tag ? 'https://www.googletagmanager.com' : "'none'"
  return [
    "default-src 'self'",
    `script-src ${script}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src ${img}`,
    "font-src 'self'",
    `connect-src ${connect}`,
    `frame-src ${frame}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "worker-src 'self'",
    https ? 'upgrade-insecure-requests' : ''
  ].filter(Boolean).join('; ')
}

export function proxy(request) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const policy = csp(nonce)
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', policy)
  const response = NextResponse.next({request: {headers: requestHeaders}})
  response.headers.set('Content-Security-Policy', policy)
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()')
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin')
  response.headers.set('X-DNS-Prefetch-Control', 'off')
  if (siteUrl().startsWith('https://')) {
    response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload')
  }
  return response
}

export const config = {
  matcher: [
    {
      source: '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|manifest.webmanifest|assets/).*)',
      missing: [
        {type: 'header', key: 'next-router-prefetch'},
        {type: 'header', key: 'purpose', value: 'prefetch'}
      ]
    }
  ]
}
