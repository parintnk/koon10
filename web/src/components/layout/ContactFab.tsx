import type { Dictionary } from '@/i18n/dictionaries'
import { siteConfig } from '@/site.config'
import { FabDismiss } from './FabDismiss'

export function ContactFab({ dict }: { dict: Dictionary }) {
  const { contacts } = siteConfig
  const t = dict.fab
  return (
    <details className="fab">
      <summary aria-label={t.label}>
        <svg className="ico" viewBox="0 0 24 24"><path fill="currentColor" d="M12 3c5 0 9 3.6 9 8s-4 8-9 8c-1 0-2-.1-2.9-.4L4.5 20.5l1.2-3.7C4 15.4 3 13.3 3 11c0-4.4 4-8 9-8z" /><circle cx="8" cy="11" r="1.4" fill="#0B1F3A" /><circle cx="12" cy="11" r="1.4" fill="#0B1F3A" /><circle cx="16" cy="11" r="1.4" fill="#0B1F3A" /></svg>
        <svg className="x" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </summary>
      <ul>
        <li><a className="line" href={contacts.lineUrl} target="_blank" rel="noopener">{t.line} <i><svg viewBox="0 0 24 24"><path fill="#fff" d="M12 2.5c5.5 0 10 3.6 10 8.1 0 1.8-.7 3.4-2.1 4.9-2 2.4-6.5 5.2-7.6 5.7s-.9-.2-.9-.5l.1-.9c0-.3 0-.7-.1-.9-.1-.3-.5-.4-.9-.5C5.5 17.8 2 14.5 2 10.6c0-4.5 4.5-8.1 10-8.1z" /><text x="12" y="12.9" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="5.6" fill="#06C755">LINE</text></svg></i></a></li>
        <li><a href={`tel:${contacts.phone}`}>{t.call} <i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></svg></i></a></li>
        <li><a href={`mailto:${contacts.email}`}>{t.email} <i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg></i></a></li>
      </ul>
      <FabDismiss />
    </details>
  )
}
