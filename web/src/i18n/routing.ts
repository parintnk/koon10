import type { Locale } from './config'

export type RouteResult =
  | { action: 'next' }
  | { action: 'rewrite'; to: string }
  | { action: 'redirect'; to: string; status: 301 }

const PASSTHROUGH = /^\/(admin|api|_next)(\/|$)/
// real static files only, so slugs like /blog/v1.2 still route
const HAS_EXTENSION = /\.(?:txt|xml|ico|png|jpe?g|webp|avif|gif|svg|webmanifest|js|css|map|woff2?)$/i

export function routeRequest(pathname: string, search: string): RouteResult {
  if (PASSTHROUGH.test(pathname) || HAS_EXTENSION.test(pathname)) return { action: 'next' }
  if (pathname === '/en' || pathname.startsWith('/en/')) return { action: 'next' }
  if (pathname === '/th' || pathname.startsWith('/th/'))
    return { action: 'redirect', to: (pathname.slice(3) || '/') + search, status: 301 }
  return { action: 'rewrite', to: '/th' + (pathname === '/' ? '' : pathname) + search }
}

export function localizePath(path: string, locale: Locale): string {
  if (locale === 'th') return path
  if (path === '/' || path.startsWith('/#')) return '/en' + path.slice(1)
  return '/en' + path
}
