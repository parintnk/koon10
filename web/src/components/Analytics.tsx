import { GoogleAnalytics } from '@next/third-parties/google'

// GA4 without a cookie banner (owner's decision, see spec). Renders nothing unless NEXT_PUBLIC_GA_ID is set.
export function Analytics() {
  const id = process.env.NEXT_PUBLIC_GA_ID
  return id ? <GoogleAnalytics gaId={id} /> : null
}
