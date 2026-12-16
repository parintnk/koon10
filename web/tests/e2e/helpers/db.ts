import 'dotenv/config'
import pg from 'pg'

// Dev-DB helpers for e2e. Unavailable (and those tests skip) when testing a remote stack.
export const hasDb = !process.env.PLAYWRIGHT_BASE_URL

async function q<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const c = new pg.Client({ connectionString: process.env.DATABASE_URL })
  await c.connect()
  try {
    return (await c.query(sql, params)).rows as T[]
  } finally {
    await c.end()
  }
}

export const leadsByEmail = (email: string) => q('SELECT * FROM leads WHERE email = $1', [email])
export const deleteLeads = (emailLike: string) => q('DELETE FROM leads WHERE email LIKE $1', [emailLike])
export const insertLead = (l: { name: string; email: string; service: string; sourcePath: string; locale?: string }) =>
  q(
    `INSERT INTO leads (name, email, service, source_path, locale, consent, status, updated_at, created_at)
     VALUES ($1, $2, $3, $4, $5, true, 'new', now(), now()) RETURNING id`,
    [l.name, l.email, l.service, l.sourcePath, l.locale ?? 'th'],
  )
