import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'
import { revalidateTag } from 'next/cache'

/** Expire the cached queries with these tags so the next page view reads the edit (spec §17). */
export function revalidateHooks(...tags: string[]): { afterChange: CollectionAfterChangeHook[]; afterDelete: CollectionAfterDeleteHook[] } {
  const run = ({ req }: { req: { context: Record<string, unknown> } }) => {
    if (!req.context.disableRevalidate) for (const tag of tags) revalidateTag(tag, { expire: 0 })
  }
  return {
    afterChange: [({ doc, req }) => (run({ req }), doc)],
    afterDelete: [({ doc, req }) => (run({ req }), doc)],
  }
}
