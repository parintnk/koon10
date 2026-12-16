import type { Access, FieldAccess } from 'payload'

type Role = 'admin' | 'editor'
const role = (user: unknown): Role | undefined => (user as { role?: Role } | null)?.role

export const isAdmin: Access = ({ req }) => role(req.user) === 'admin'
export const isAdminOrEditor: Access = ({ req }) => role(req.user) === 'admin' || role(req.user) === 'editor'
export const isLoggedIn: Access = ({ req }) => Boolean(req.user)
export const isAdminField: FieldAccess = ({ req }) => role(req.user) === 'admin'

/** Admins see everyone; anyone else only themselves. */
export const isAdminOrSelf: Access = ({ req }) =>
  role(req.user) === 'admin' ? true : req.user ? { id: { equals: req.user.id } } : false
