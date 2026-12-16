// The only place that talks to GA4. No-op until gtag exists (NEXT_PUBLIC_GA_ID set and script loaded).
type GaEvent = 'generate_lead' | 'audit_url_submit' | 'contact_click'

export function track(event: GaEvent, params?: Record<string, string>): void {
  const w = window as unknown as { gtag?: (...a: unknown[]) => void }
  w.gtag?.('event', event, params)
}
