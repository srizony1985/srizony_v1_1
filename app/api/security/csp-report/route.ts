import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

// CSP reports are intentionally discarded: they are best-effort telemetry and
// were not persisted. Avoid parsing untrusted payloads or touching the database.
export function POST() {
  return new NextResponse(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
}
