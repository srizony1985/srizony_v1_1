import { NextResponse } from 'next/server'
import { createHash, randomUUID } from 'node:crypto'
import { sql } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/lib/db'
import { VISITOR_COOKIE } from '@/lib/authSession'
import { enforcePublicRequestLimits } from '@/lib/publicRateLimit'

const schema = z.object({ visitorId: z.string().uuid().optional(), path: z.string().trim().min(1).max(1000), referrer: z.string().max(2000).optional() })
const BOT_USER_AGENT = /bot|crawler|spider|crawling|slurp|bingpreview|facebookexternalhit|headlesschrome|lighthouse|pagespeed|uptimerobot|monitoring|curl|wget|python-requests/i
const NO_STORE = { 'Cache-Control': 'no-store' }

export async function POST(req: Request) {
  const userAgent = req.headers.get('user-agent') || ''
  const purpose = `${req.headers.get('purpose') || ''} ${req.headers.get('sec-purpose') || ''}`
  if (BOT_USER_AGENT.test(userAgent) || /prefetch|prerender/i.test(purpose)) return new NextResponse(null, { status: 204, headers: NO_STORE })

  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success || !db) return new NextResponse(null, { status: 204, headers: NO_STORE })
  const visitorId = parsed.data.visitorId || randomUUID()
  // Deterministic sample: the same visitor is either consistently included or skipped.
  if (createHash('sha256').update(visitorId).digest()[0] % 4 !== 0) return new NextResponse(null, { status: 204, headers: NO_STORE })

  try {
    const limits = await enforcePublicRequestLimits({ request: req, scope: 'visitor-tracking', subject: visitorId, subjectLimit: 24, subjectWindowSeconds: 3600, ipLimit: 60, ipWindowSeconds: 60 })
    if (!limits.allowed) return new NextResponse(null, { status: 204, headers: NO_STORE })
  } catch {
    return new NextResponse(null, { status: 204, headers: NO_STORE })
  }

  try {
    await db.execute(sql`
      WITH upserted AS (
        INSERT INTO site_visitors (visitor_id, last_path, referrer, user_agent, page_views)
        VALUES (${visitorId}, ${parsed.data.path}, ${parsed.data.referrer || null}, ${userAgent || null}, 1)
        ON CONFLICT (visitor_id) DO UPDATE SET
          last_seen_at = now(), last_path = EXCLUDED.last_path, referrer = EXCLUDED.referrer,
          user_agent = EXCLUDED.user_agent, page_views = site_visitors.page_views + 1
        RETURNING visitor_id
      )
      INSERT INTO visitor_events (visitor_id, path, referrer, user_agent)
      SELECT visitor_id, ${parsed.data.path}, ${parsed.data.referrer || null}, ${userAgent || null} FROM upserted
    `)
  } catch { /* optional analytics must never block public navigation */ }

  const response = new NextResponse(null, { status: 204, headers: NO_STORE })
  response.cookies.set(VISITOR_COOKIE, visitorId, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 60 * 60 * 24 * 365, path: '/' })
  return response
}
