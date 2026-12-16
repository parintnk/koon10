'use client'
import { useEffect } from 'react'
import { track } from '@/lib/analytics'

// Close the contact <details> on an outside click or Esc (ported from site/index.html).
export function FabDismiss() {
  useEffect(() => {
    const f = document.querySelector<HTMLDetailsElement>('.fab')!
    const onClick = (e: MouseEvent) => { if (f.open && !f.contains(e.target as Node)) f.open = false }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && f.open) { f.open = false; f.querySelector('summary')!.focus() } }
    const links = [...f.querySelectorAll<HTMLAnchorElement>('a')]
    const onLink = (e: Event) => {
      const href = (e.currentTarget as HTMLAnchorElement).href
      track('contact_click', { channel: href.startsWith('tel:') ? 'phone' : href.startsWith('mailto:') ? 'email' : 'line' })
    }
    links.forEach((a) => a.addEventListener('click', onLink))
    document.addEventListener('click', onClick); document.addEventListener('keydown', onKey)
    return () => {
      links.forEach((a) => a.removeEventListener('click', onLink)); document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey) }
  }, [])
  return null
}
