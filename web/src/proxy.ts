import { NextResponse, type NextRequest } from 'next/server'
import { routeRequest } from '@/i18n/routing'

export function proxy(req: NextRequest) {
  const r = routeRequest(req.nextUrl.pathname, req.nextUrl.search)
  if (r.action === 'rewrite') return NextResponse.rewrite(new URL(r.to, req.url))
  if (r.action === 'redirect') return NextResponse.redirect(new URL(r.to, req.url), r.status)
  return NextResponse.next()
}

export const config = { matcher: ['/((?!_next/|admin(?:/|$)|api(?:/|$)).*)'] }  // anchored: /apis, /administration still get Thai routing
