// Only for strings from src/i18n/*.json (repo-owned, may carry <em>, <b>, <br>, <mark>).
// Never pass CMS or user input: use Lexical RichText for those.
export const trustedHtml = (s: string) => ({ dangerouslySetInnerHTML: { __html: s } })
