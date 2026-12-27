import { useMemo } from 'react'
import type { Components } from 'react-markdown'

import { ProseCodeBlock, ProseH2, ProseH3, ProseImage, ProseLink, ProseTable } from '@/components/journal/journal-prose'
import { renderJournalMarkdown } from '@/features/journal/markdown'

const components: Components = {
  a: ProseLink,
  h2: ProseH2,
  h3: ProseH3,
  img: ProseImage,
  pre: ProseCodeBlock,
  table: ProseTable,
}

/** Parses an article body once per Markdown string: the rendered body and its h2/h3 outline for the table of contents. */
export function useJournalProse(markdown: string) {
  return useMemo(() => renderJournalMarkdown(markdown, components), [markdown])
}
