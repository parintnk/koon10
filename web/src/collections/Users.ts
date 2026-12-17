import { APIError, type CollectionConfig, type PayloadRequest } from 'payload'
import { isAdmin, isAdminField, isAdminOrSelf } from '../access'

/** Refuse to remove the only admin: nobody could manage users or leads afterwards. */
async function keepOneAdmin(req: PayloadRequest, id: string | number) {
  const others = await req.payload.count({ collection: 'users', req, where: { and: [{ role: { equals: 'admin' } }, { id: { not_equals: id } }] } })
  if (!others.totalDocs) throw new APIError('The last admin cannot be removed or demoted. Make another user an admin first.', 400, undefined, true)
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
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        if (operation === 'create' && (await req.payload.count({ collection: 'users', req })).totalDocs === 0)
          data.role = 'admin'
        if (operation === 'update' && originalDoc?.role === 'admin' && data.role && data.role !== 'admin') await keepOneAdmin(req, originalDoc.id)
        return data
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        const u = await req.payload.findByID({ collection: 'users', id, req, depth: 0 })
        if (u.role === 'admin') await keepOneAdmin(req, id)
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
