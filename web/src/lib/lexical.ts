import type { SerializedEditorState, SerializedLexicalNode } from '@payloadcms/richtext-lexical/lexical'

export type Block = { h2: string } | { h3: string } | { p: string } | { ul: string[] } | { ol: string[] }

const base = { format: '', indent: 0, version: 1, direction: 'ltr' as const }

/** Text with **bold** runs. */
function runs(s: string) {
  return s
    .split(/(\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((part) => {
      const bold = part.startsWith('**') && part.endsWith('**')
      return { type: 'text', text: bold ? part.slice(2, -2) : part, format: bold ? 1 : 0, style: '', mode: 'normal', detail: 0, version: 1 }
    })
}

function node(b: Block): SerializedLexicalNode {
  if ('h2' in b || 'h3' in b) return { ...base, type: 'heading', tag: 'h2' in b ? 'h2' : 'h3', children: runs('h2' in b ? b.h2 : b.h3) } as SerializedLexicalNode
  if ('p' in b) return { ...base, type: 'paragraph', textFormat: 0, textStyle: '', children: runs(b.p) } as SerializedLexicalNode
  const items = 'ul' in b ? b.ul : b.ol
  return {
    ...base,
    type: 'list',
    listType: 'ul' in b ? 'bullet' : 'number',
    tag: 'ul' in b ? 'ul' : 'ol',
    start: 1,
    children: items.map((t, i) => ({ ...base, type: 'listitem', value: i + 1, children: runs(t) })),
  } as SerializedLexicalNode
}

/** Builds a Payload Lexical document from simple blocks (used by the seed script). */
export function blocksToLexical(blocks: Block[]): SerializedEditorState {
  return { root: { ...base, type: 'root', children: blocks.map(node) } } as SerializedEditorState
}
