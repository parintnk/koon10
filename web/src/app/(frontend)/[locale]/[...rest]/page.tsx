import { notFound } from 'next/navigation'

// ponytail: catch-all so unknown paths 404 inside the [locale] layout (correct <html lang>)
export default function CatchAll() {
  notFound()
}
