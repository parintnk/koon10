import type { Payload } from 'payload'

let cached: Promise<Payload> | undefined

/** Payload bound to DATABASE_URL_TEST (koon10_test). Never points at the dev DB. */
export function getTestPayload(): Promise<Payload> {
  if (!process.env.DATABASE_URL_TEST) throw new Error('DATABASE_URL_TEST is not set')
  process.env.DATABASE_URL = process.env.DATABASE_URL_TEST
  cached ??= (async () => {
    // fresh schema every run: Payload's dev push would otherwise prompt interactively on changed columns
    const { default: pg } = await import('pg')
    const client = new pg.Client({ connectionString: process.env.DATABASE_URL_TEST })
    await client.connect()
    await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public')
    await client.end()
    const { getPayload } = await import('payload')
    const { default: config } = await import('@payload-config')
    return getPayload({ config })
  })()
  return cached
}

export async function resetCollections(payload: Payload, slugs: string[]) {
  for (const collection of slugs)
    await payload.delete({ collection: collection as 'users', where: { id: { exists: true } }, overrideAccess: true })
}
