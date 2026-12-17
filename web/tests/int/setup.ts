import type { Payload } from 'payload'

let cached: Promise<Payload> | undefined

/** Payload bound to DATABASE_URL_TEST (koon10_test). Never points at the dev DB. */
export function getTestPayload(): Promise<Payload> {
  if (process.env.DATABASE_URL !== process.env.DATABASE_URL_TEST) throw new Error('int tests must load tests/int/env.ts first')
  cached ??= (async () => {
    // fresh schema every run: Payload's dev push would otherwise prompt interactively on changed columns
    const { default: pg } = await import('pg')
    const client = new pg.Client({ connectionString: process.env.DATABASE_URL_TEST })
    await client.connect()
    await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public')
    await client.end()
    const { getPayload } = await import('payload')
    const { default: config } = await import('@payload-config')
    const payload = await getPayload({ config })
    const db = await payload.db.drizzle.execute('select current_database() as name')
    const name = (db as unknown as { rows: { name: string }[] }).rows[0].name
    if (!name.endsWith('_test')) throw new Error(`refusing to run int tests against ${name}`)
    return payload
  })()
  return cached
}

export async function resetCollections(payload: Payload, slugs: string[]) {
  for (const collection of slugs)
    if (collection === 'users') await payload.db.deleteMany({ collection, where: { id: { exists: true } } }) // the last-admin guard rightly refuses "delete everyone"
    else await payload.delete({ collection: collection as 'users', where: { id: { exists: true } }, overrideAccess: true })
}
