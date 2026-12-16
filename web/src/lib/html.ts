// Dictionary strings are our own repo JSON and may carry inline tags (<em>, <b>, <br>, <mark>).
export const html = (s: string) => ({ dangerouslySetInnerHTML: { __html: s } })
