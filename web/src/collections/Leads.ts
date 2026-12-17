import type { CollectionConfig } from 'payload'
import { isAdmin } from '../access'

export const SERVICES = ['web-design', 'seo', 'aeo', 'bundle', 'unsure'] as const

export const Leads: CollectionConfig = {
  slug: 'leads',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'service', 'status', 'createdAt'] },
  access: {
    create: () => false, // only the submitLead server action writes, via the Local API with overrideAccess
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'company', type: 'text' },
    { name: 'website', type: 'text' },
    { name: 'email', type: 'email' },
    { name: 'phone', type: 'text' },
    { name: 'lineId', type: 'text' },
    { name: 'service', type: 'select', required: true, options: [...SERVICES] },
    { name: 'message', type: 'textarea' },
    { name: 'status', type: 'select', required: true, defaultValue: 'new', options: ['new', 'contacted', 'won', 'lost'] },
    { name: 'notes', type: 'textarea' },
    {
      type: 'collapsible',
      label: 'Source',
      admin: { initCollapsed: true },
      fields: [
        { name: 'locale', type: 'select', options: ['th', 'en'] },
        { name: 'sourcePath', type: 'text' },
        { name: 'utmSource', type: 'text' },
        { name: 'utmMedium', type: 'text' },
        { name: 'utmCampaign', type: 'text' },
        { name: 'consent', type: 'checkbox', required: true },
        { name: 'consentAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'ipHash', type: 'text', index: true, admin: { hidden: true } },
        { name: 'submissionId', type: 'text', unique: true, index: true, admin: { readOnly: true } },
      ],
    },
  ],
}
