import { buildJournal } from './entries.ts'

/*
 * Journal articles are static Markdown files in src/content/journal/, bundled at build time.
 * This module is only imported by the lazy-loaded Journal pages and by Home through a dynamic import (for the
 * latest-article card), so article text stays out of the main bundle.
 * Drafts (`draft: true`) are visible in development only.
 */
const files = import.meta.glob<string>('/src/content/journal/*.md', { query: '?raw', import: 'default', eager: true })

export const journalEntries = buildJournal(files, { includeDrafts: import.meta.env.DEV })

export function findJournalEntry(slug: string | undefined) {
  return journalEntries.find((entry) => entry.slug === slug) ?? null
}
