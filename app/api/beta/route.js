import {DatabaseSync} from 'node:sqlite'
import {chmodSync, mkdirSync} from 'node:fs'
import path from 'node:path'
import {allowedOrigins, betaDir, betaRateLimit} from '../../../lib/env'
import {notifyBetaSignup} from '../../../lib/mail'

const hits = new Map()
const WINDOW_MS = 10 * 60 * 1000
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function jsonType(value) {
  return typeof value === 'string' && /^application\/json(?:\s*;|$)/i.test(value)
}

function clientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim().slice(0, 64) || 'local'
  return (request.headers.get('x-real-ip') || 'local').slice(0, 64)
}

function limited(ip) {
  const now = Date.now()
  if (hits.size > 4000) {
    for (const [key, times] of hits) {
      const fresh = times.filter(time => now - time < WINDOW_MS)
      if (fresh.length) hits.set(key, fresh)
      else hits.delete(key)
    }
  }
  const recent = (hits.get(ip) || []).filter(time => now - time < WINDOW_MS)
  if (recent.length >= betaRateLimit()) {
    hits.set(ip, recent)
    return true
  }
  recent.push(now)
  hits.set(ip, recent)
  return false
}

function originAllowed(request) {
  const origin = request.headers.get('origin')
  if (!origin) return false
  try {
    return allowedOrigins().has(new URL(origin).origin)
  } catch {
    return false
  }
}

function fail(status, extra) {
  return new Response(null, {status, headers: extra})
}

export function GET() {
  return fail(405, {Allow: 'POST'})
}

export async function POST(request) {
  if (!originAllowed(request)) return fail(403)
  if (!jsonType(request.headers.get('content-type'))) return fail(400)
  if (limited(clientIp(request))) return fail(429, {'Retry-After': '600'})

  const raw = await request.text()
  if (!raw || raw.length > 2048) return fail(400)
  let data
  try { data = JSON.parse(raw) } catch { return fail(400) }
  if (!data || typeof data !== 'object') return fail(400)
  if (typeof data.company === 'string' && data.company.trim()) return Response.json({saved: true})

  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : ''
  const platforms = ['macOS', 'iOS', 'iPadOS'].filter(platform => Array.isArray(data.platforms) && data.platforms.includes(platform))
  if (!platforms.length || data.consent !== true || email.length > 254 || !EMAIL.test(email)) return fail(422)

  const dir = path.resolve(process.cwd(), betaDir())
  mkdirSync(dir, {recursive: true, mode: 0o700})
  const file = path.join(dir, 'interest.sqlite')
  const db = new DatabaseSync(file)
  try {
    db.exec('PRAGMA journal_mode = WAL')
    db.exec('PRAGMA busy_timeout = 3000')
    db.exec('CREATE TABLE IF NOT EXISTS interest(email TEXT, platform TEXT, consent_at TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(email,platform))')
    const previous = db.prepare('SELECT platform FROM interest WHERE email=?').all(email).map(row => row.platform)
    db.exec('BEGIN')
    const insert = db.prepare('INSERT OR IGNORE INTO interest(email,platform) VALUES(?,?)')
    platforms.forEach(platform => insert.run(email, platform))
    db.exec('COMMIT')
    chmodSync(file, 0o600)
    for (const extra of ['-wal', '-shm']) {
      try { chmodSync(file + extra, 0o600) } catch {}
    }
    const added = platforms.filter(platform => !previous.includes(platform))
    if (added.length) {
      try { await notifyBetaSignup({email, platforms, isNew: !previous.length}) }
      catch {}
    }
    return Response.json({saved: true})
  } catch {
    try { db.exec('ROLLBACK') } catch {}
    return fail(503)
  } finally {
    db.close()
  }
}
