import type { ReactElement } from 'react'
import Markdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'

/** An h2/h3 in an article body. `id` is the rendered element id and the URL fragment of the section. */
export type JournalHeading = { depth: 2 | 3; text: string; id: string }

/** Structural view of the mdast and hast nodes this module reads; both trees share these fields. */
type TreeNode = {
  type: string
  depth?: number
  value?: string
  alt?: string | null
  title?: string | null
  children?: TreeNode[]
  data?: { hName?: string; hProperties?: Record<string, unknown> }
}

/** The text-bearing fields shared by Markdown (mdast) and rendered (hast) nodes. */
type TextNode = { value?: unknown; alt?: unknown; properties?: { alt?: unknown }; children?: readonly TextNode[] }

/** Plain text of a Markdown (mdast) or rendered (hast) node, including image alt text. */
export function nodeText(node: TextNode | undefined): string {
  if (!node) return ''
  if (typeof node.value === 'string') return node.value
  if (typeof node.alt === 'string') return node.alt
  if (typeof node.properties?.alt === 'string') return node.properties.alt
  return (node.children ?? []).map(nodeText).join('')
}

/** URL-fragment slug: lowercase letters, marks, and digits of any script, words joined by single hyphens. */
export function headingSlug(text: string): string {
  const slug = text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-|-$/g, '')
  return slug || 'section'
}

function* walk(node: TreeNode): Generator<TreeNode> {
  yield node
  for (const child of node.children ?? []) yield* walk(child)
}

/**
 * Remark plugin: gives every h2/h3 a unique slug id (repeats get -2, -3, …) and reports them in document order.
 * The table of contents uses the reported outline, so its links and the rendered ids come from one pass.
 */
export function remarkHeadingIds({ onOutline }: { onOutline?: (outline: JournalHeading[]) => void } = {}) {
  return (tree: unknown) => {
    const used = new Set<string>()
    const outline: JournalHeading[] = []
    for (const node of walk(tree as TreeNode)) {
      if (node.type !== 'heading' || (node.depth !== 2 && node.depth !== 3)) continue
      const text = nodeText(node).trim()
      const base = headingSlug(text)
      let id = base
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`
      used.add(id)
      node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id } }
      outline.push({ depth: node.depth, text, id })
    }
    onOutline?.(outline)
  }
}

/** Remark plugin: a paragraph holding only an image with a title, `![alt](src "caption")`, becomes a figure with a caption. */
export function remarkFigures() {
  return (tree: unknown) => {
    for (const node of walk(tree as TreeNode)) {
      if (node.type !== 'paragraph') continue
      const content = (node.children ?? []).filter((child) => !(child.type === 'text' && !child.value?.trim()))
      const image = content.length === 1 && content[0].type === 'image' ? content[0] : null
      const caption = image?.title?.trim()
      if (!image || !caption) continue
      node.data = { ...node.data, hName: 'figure' }
      node.children = [
        { ...image, title: null },
        { type: 'journalFigcaption', data: { hName: 'figcaption' }, children: [{ type: 'text', value: caption }] },
      ]
    }
  }
}

/** Renders an article body and returns its h2/h3 outline from the same parse. */
export function renderJournalMarkdown(markdown: string, components?: Components): { content: ReactElement; outline: JournalHeading[] } {
  let outline: JournalHeading[] = []
  const content = Markdown({
    children: markdown,
    components,
    remarkPlugins: [remarkGfm, remarkFigures, [remarkHeadingIds, { onOutline: (headings: JournalHeading[]) => (outline = headings) }]],
  })
  return { content, outline }
}
