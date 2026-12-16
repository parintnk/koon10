import { describe, expect, it } from 'vitest'
import { blocksToLexical } from '@/lib/lexical'

describe('blocksToLexical', () => {
  it('maps headings, paragraphs and lists to Lexical nodes', () => {
    const { root } = blocksToLexical([{ h2: 'A' }, { p: 'b' }, { ul: ['x', 'y'] }, { h3: 'C' }])
    expect(root.type).toBe('root')
    expect(root.children.map((n) => n.type)).toEqual(['heading', 'paragraph', 'list', 'heading'])
    expect(root.children[0]).toMatchObject({ tag: 'h2', children: [{ type: 'text', text: 'A' }] })
    expect(root.children[3]).toMatchObject({ tag: 'h3' })
    const list = root.children[2] as unknown as { listType: string; tag: string; children: { type: string; value: number }[] }
    expect(list).toMatchObject({ listType: 'bullet', tag: 'ul' })
    expect(list.children.map((c) => [c.type, c.value])).toEqual([['listitem', 1], ['listitem', 2]])
  })
  it('turns **bold** into a bold text run', () => {
    const p = blocksToLexical([{ p: 'a **b** c' }]).root.children[0] as unknown as { children: { text: string; format: number }[] }
    expect(p.children.map((t) => [t.text, t.format])).toEqual([['a ', 0], ['b', 1], [' c', 0]])
  })
})
