'use client'
import { useEffect } from 'react'

export const UTM_KEY = 'k10_utm'
type Utm = { utmSource: string; utmMedium: string; utmCampaign: string }

/**
 * The campaign of the session's first page view: stored on first call, read back afterwards.
 * LeadForm calls this itself: its effect runs before UtmCapture's (children first), so it cannot rely on it.
 */
export function readUtm(): Partial<Utm> {
  try {
    const saved = sessionStorage.getItem(UTM_KEY)
    if (saved) return JSON.parse(saved)
    const q = new URLSearchParams(location.search)
    const utm = { utmSource: q.get('utm_source') ?? '', utmMedium: q.get('utm_medium') ?? '', utmCampaign: q.get('utm_campaign') ?? '' }
    sessionStorage.setItem(UTM_KEY, JSON.stringify(utm))
    return utm
  } catch {
    return {} // storage disabled or bad JSON: leads simply carry no UTM
  }
}

/** Records the landing campaign on pages without a form, so a form opened later still gets it. */
export function UtmCapture() {
  useEffect(() => void readUtm(), [])
  return null
}
