import 'server-only'
import type { Locale } from './config'

export type Dictionary = typeof import('./th.json')

const loaders: Record<Locale, () => Promise<Dictionary>> = {
  th: () => import('./th.json').then((m) => m.default),
  en: () => import('./en.json').then((m) => m.default),
}

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return loaders[locale]()
}
