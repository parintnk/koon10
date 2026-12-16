'use client'
import { useEffect } from 'react'

// Close the contact <details> on an outside click or Esc (ported from site/index.html).
export function FabDismiss() {
  useEffect(() => {
    const f = document.querySelector<HTMLDetailsElement>('.fab')!
    const onClick = (e: MouseEvent) => { if (f.open && !f.contains(e.target as Node)) f.open = false }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && f.open) { f.open = false; f.querySelector('summary')!.focus() } }
    document.addEventListener('click', onClick); document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey) }
  }, [])
  return null
}
