'use client'
import { useEffect } from 'react'

export const UTM_KEY = 'k10_utm'

/** First page view of the session: remember the campaign that brought the visitor. */
export function UtmCapture() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(UTM_KEY)) return
      const q = new URLSearchParams(location.search)
      const utm = { utmSource: q.get('utm_source') ?? '', utmMedium: q.get('utm_medium') ?? '', utmCampaign: q.get('utm_campaign') ?? '' }
      sessionStorage.setItem(UTM_KEY, JSON.stringify(utm))
    } catch {} // storage disabled: leads simply carry no UTM
  }, [])
  return null
}
