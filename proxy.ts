import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers)
  headers.set('x-srizony-pathname', request.nextUrl.pathname)
  return NextResponse.next({ request: { headers } })
}

// This header is consumed by the root layout for public document-page locale
// resolution. API requests, Next assets and file-like URLs do not need it.
export const config = {
  matcher: ['/((?!api(?:/|$)|_next/|favicon\\.ico$|robots\\.txt$|sitemap\\.xml$|.*\\.[^/]+$).*)'],
}
