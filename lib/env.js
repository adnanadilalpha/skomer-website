const DEFAULT_SITE_URL = 'http://127.0.0.1:3210'
const GTM_PATTERN = /^GTM-[A-Z0-9]+$/

function trimSlash(value) {
  return value.replace(/\/+$/, '')
}

export function siteUrl() {
  const raw = (process.env.SITE_URL || DEFAULT_SITE_URL).trim()
  try {
    const url = new URL(raw)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return DEFAULT_SITE_URL
    return trimSlash(url.origin)
  } catch {
    return DEFAULT_SITE_URL
  }
}

export function gtmId() {
  const id = (process.env.GTM_ID || '').trim().toUpperCase()
  return GTM_PATTERN.test(id) ? id : ''
}

export function betaDir() {
  return process.env.BETA_DIR || '.data'
}

export function betaRateLimit() {
  const value = Number(process.env.BETA_RATE_LIMIT || 8)
  return Number.isFinite(value) && value > 0 ? Math.min(value, 60) : 8
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function mailbox(value) {
  const raw = (value || '').trim()
  if (!raw) return ''
  const angled = raw.match(/<([^>]+)>/)
  const email = (angled ? angled[1] : raw).trim().toLowerCase()
  return EMAIL.test(email) ? email : ''
}

export function resendKey() {
  return (process.env.RESEND_API_KEY || '').trim()
}

export function audienceId() {
  return (process.env.AUDIENCE_ID || '').trim()
}

export function mailTo() {
  return mailbox(process.env.MAIL_TO)
}

export function mailFrom() {
  const email = mailbox(process.env.MAIL_FROM)
  return email ? `Skomer <${email}>` : ''
}

export function mailReady() {
  return Boolean(resendKey() && mailTo() && mailFrom())
}

export function mailSiteUrl() {
  const url = siteUrl()
  return url.startsWith('https://') ? url : 'https://getskomer.com'
}

export function allowedOrigins() {
  const origins = new Set([
    siteUrl(),
    'http://127.0.0.1:3210',
    'http://localhost:3210'
  ])
  for (const item of (process.env.BETA_ALLOWED_ORIGINS || '').split(',')) {
    const origin = item.trim()
    if (!origin) continue
    try { origins.add(trimSlash(new URL(origin).origin)) } catch {}
  }
  return origins
}

export const site = {
  name: 'Skomer',
  title: 'Skomer Browser — Explore freely. Safe by design.',
  description: 'Request a free Skomer beta invitation. A quieter native browser for macOS, iOS and iPadOS, coming soon.',
  locale: 'en_GB'
}
