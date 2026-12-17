import { APIError, type CollectionBeforeOperationHook, type CollectionConfig, type Where } from 'payload'
import { isAdmin, isAdminField, isAdminOrSelf } from '../access'

/**
 * Refuse an operation that would leave no admin: nobody could manage users or leads afterwards.
 * Runs once per operation, so a bulk delete or "edit many" in the Users list is judged as a whole
 * (per-document hooks run concurrently there and each sees the other admins still present).
 */
const keepOneAdmin: CollectionBeforeOperationHook = async ({ args, operation, req }) => {
  const { id, where: bulk, data } = args as { id?: string | number; where?: Where; data?: { role?: string } } // delete/update args
  const demotes = operation === 'update' && data?.role !== undefined && data.role !== 'admin'
  if (operation !== 'delete' && !demotes) return args
  const where: Where = id !== undefined ? { id: { equals: id } } : (bulk ?? {})
  const { docs } = await req.payload.find({ collection: 'users', where, req, depth: 0, pagination: false, overrideAccess: true })
  const targets = docs.filter((u) => u.role === 'admin').map((u) => u.id)
  if (!targets.length) return args
  const others = await req.payload.count({ collection: 'users', req, where: { and: [{ role: { equals: 'admin' } }, { id: { not_in: targets } }] } })
  if (!others.totalDocs) throw new APIError('The last admin cannot be removed or demoted. Make another user an admin first.', 400, undefined, true)
  return args
}

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'role'] },
  auth: true,
  access: {
    create: isAdmin, // the very first user comes through /admin first-register, which bypasses access
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isAdmin,
  },
  hooks: {
    beforeOperation: [keepOneAdmin],
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation === 'create' && (await req.payload.count({ collection: 'users', req })).totalDocs === 0)
          data.role = 'admin'
        return data
      },
    ],
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
      ],
      access: { create: isAdminField, update: isAdminField },
    },
  ],
}
