export interface JournalCategory {
  id: string
  name: string
  description: string
}

/** Journal categories, in filter order. Article frontmatter uses the `id`. */
export const JOURNAL_CATEGORIES = [
  { id: 'announcements', name: 'Announcements', description: 'Important news about MindsKit.' },
  { id: 'new-tools', name: 'New Tools', description: 'Introductions to new tools.' },
  { id: 'development', name: 'Development', description: 'Progress on building MindsKit.' },
  { id: 'behind-the-scenes', name: 'Behind the Scenes', description: 'The thinking and reasons behind decisions.' },
  { id: 'roadmap', name: 'Roadmap', description: 'Plans and upcoming features.' },
  { id: 'milestones', name: 'Milestones', description: 'Project achievements.' },
  { id: 'community', name: 'Community', description: 'Feedback and suggestions from people who use MindsKit.' },
  { id: 'personal-notes', name: 'Personal Notes', description: 'Notes and stories from the developer.' },
] as const satisfies readonly JournalCategory[]

export type JournalCategoryId = (typeof JOURNAL_CATEGORIES)[number]['id']

export function isJournalCategoryId(value: unknown): value is JournalCategoryId {
  return JOURNAL_CATEGORIES.some((category) => category.id === value)
}

export function journalCategoryName(id: JournalCategoryId): string {
  return JOURNAL_CATEGORIES.find((category) => category.id === id)?.name ?? id
}
