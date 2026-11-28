import { setDefaultResultOrder } from 'node:dns'

// Neon HTTP uses Node's fetch. Prefer IPv4 first so local development does not
// fail when an IPv6 route/resolver is available but unusable. This mirrors the
// NODE_OPTIONS=--enable-network-family-autoselection workaround while keeping
// the fix inside the application.
setDefaultResultOrder('ipv4first')

import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import { assertDatabaseTargetsConfirmed } from '@/lib/db-target-safety'


const databaseWritingCliEntries = new Set([
  'seed-structural.ts', 'repair-cms.ts', 'reset-cms-content.ts', 'reset-content-details.ts',
  'migrate-public-media.ts', 'seed-demo-preview.ts', 'remove-demo-preview.ts',
])
const databaseCliEntry = (process.argv[1] || '').replaceAll('\\', '/').split('/').pop() || ''
if (databaseWritingCliEntries.has(databaseCliEntry)) assertDatabaseTargetsConfirmed()

const url = process.env.DATABASE_URL?.trim()

const sql = url ? neon(url) : null
export const db = sql ? drizzle({ client: sql }) : null

export function isTransientDatabaseError(error: unknown): boolean {
  const seen = new Set<object>()
  let current: unknown = error

  while (current) {
    if (typeof current === 'object') {
      if (seen.has(current)) break
      seen.add(current)
    }
    const message = current instanceof Error ? current.message : typeof current === 'string' ? current : ''
    if (/circuit breaker is open|fetch failed|ECONNRESET|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|ENETUNREACH|UND_ERR|socket|network|connection (?:terminated|closed|refused|timed out)|server closed the connection|quota (?:exceeded|exhausted)|compute (?:time|quota|limit)|resource exhaustion|too many requests|rate limit|usage limit|credit limit|(?:compute|project|database).*(?:quota|limit|suspend|disabled)|exceeded.*(?:limit|quota)/i.test(message)) {
      return true
    }
    if (typeof current === 'object' && current !== null) {
      const details = current as { code?: unknown; status?: unknown; statusCode?: unknown; cause?: unknown }
      const code = String(details.code || '')
      const status = Number(details.status ?? details.statusCode)
      if (/^08/.test(code) || ['57P01', '57P02', '57P03', '40001', '40P01', '53300', '53400'].includes(code) || [402, 408, 425, 429, 500, 502, 503, 504, 529].includes(status)) return true
      current = details.cause
    } else {
      current = undefined
    }
  }

  return false
}

let consecutiveTransientFailures = 0
let circuitOpenUntil = 0
let halfOpenProbeInFlight = false

class NeonCircuitOpenError extends Error {
  constructor() {
    super('Neon circuit breaker is open after repeated transient failures; the request should use the configured fallback.')
    this.name = 'NeonCircuitOpenError'
  }
}

function isSafePreConnectionRetry(error: unknown): boolean {
  const seen = new Set<object>()
  let current: unknown = error
  while (current && typeof current === 'object' && !seen.has(current)) {
    seen.add(current)
    const detail = current as { code?: unknown; cause?: unknown; message?: unknown }
    const message = current instanceof Error ? current.message : String(detail.message || '')
    const code = String(detail.code || '')
    if (/^(?:ECONNREFUSED|EAI_AGAIN|ENETUNREACH|ENOTFOUND)$/.test(code) || /\b(?:ECONNREFUSED|EAI_AGAIN|ENETUNREACH|ENOTFOUND)\b/i.test(message)) return true
    current = detail.cause
  }
  return false
}

export async function withDbRetry<T>(operation: () => Promise<T>, retries = 1): Promise<T> {
  const now = Date.now()
  if (circuitOpenUntil > now) throw new NeonCircuitOpenError()
  const halfOpen = circuitOpenUntil > 0
  if (halfOpen && halfOpenProbeInFlight) throw new NeonCircuitOpenError()
  if (halfOpen) halfOpenProbeInFlight = true

  try {
    let lastError: unknown
    for (let attempt = 0; attempt <= Math.max(0, retries); attempt += 1) {
      try {
        const result = await operation()
        consecutiveTransientFailures = 0
        circuitOpenUntil = 0
        return result
      } catch (error) {
        lastError = error
        if (isTransientDatabaseError(error)) {
          consecutiveTransientFailures += 1
          if (consecutiveTransientFailures >= 3 || halfOpen) circuitOpenUntil = Date.now() + 30_000
        }
        // Retry only clear connection-establishment failures. Do not replay a
        // write after ambiguous resets/timeouts where the server may have committed it.
        if (attempt >= retries || !isSafePreConnectionRetry(error)) throw error
        await new Promise((resolve) => setTimeout(resolve, 200 * (attempt + 1)))
      }
    }
    throw lastError instanceof Error ? lastError : new Error('Database request failed.')
  } finally {
    if (halfOpen) halfOpenProbeInFlight = false
  }
}
