'use client'
import { useEffect } from 'react'

export const UTM_KEY = 'k10_utm'
type Utm = { utmSource: string; utmMedium: string; utmCampaign: string }

/**
 * The first campaign of the session: the first page view that carries UTM is stored, later ones read it back.
 * LeadForm calls this itself: its effect runs before UtmCapture's (children first), so it cannot rely on it.
 */
export function readUtm(): Partial<Utm> {
  const q = new URLSearchParams(location.search)
  const here = { utmSource: q.get('utm_source') ?? '', utmMedium: q.get('utm_medium') ?? '', utmCampaign: q.get('utm_campaign') ?? '' }
  const tagged = Object.values(here).some(Boolean)
  try {
    const saved = sessionStorage.getItem(UTM_KEY)
    if (saved) return JSON.parse(saved)
    if (tagged) sessionStorage.setItem(UTM_KEY, JSON.stringify(here)) // an untagged first view stores nothing: a later ad click still counts
  } catch {} // storage disabled or bad JSON: this page's own UTM still counts
  return tagged ? here : {}
}

/** Records the landing campaign on pages without a form, so a form opened later still gets it. */
export function UtmCapture() {
  useEffect(() => void readUtm(), [])
  return null
}
