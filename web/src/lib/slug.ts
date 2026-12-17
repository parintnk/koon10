/** Lowercase latin, digits, Thai letters and hyphens: `seo-คืออะไร`, `what-is-seo`. */
export const SLUG_RE = /^[a-z0-9฀-๿]+(?:-[a-z0-9฀-๿]+)*$/
/** The CMS refuses longer slugs and the site 404s them before any lookup: keep both on this one number. */
export const SLUG_MAX = 200
export const isSlug = (s: string) => s.length <= SLUG_MAX && SLUG_RE.test(s)
