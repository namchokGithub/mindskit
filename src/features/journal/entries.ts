import { parse as parseYaml } from 'yaml'

import { isJournalCategoryId, JOURNAL_CATEGORIES, journalCategoryName, type JournalCategoryId } from './categories.ts'

export interface JournalEntry {
  slug: string
  title: string
  /** ISO calendar date, `YYYY-MM-DD`. */
  date: string
  category: JournalCategoryId
  tags: string[]
  excerpt: string
  cover?: string
  coverAlt?: string
  featured: boolean
  draft: boolean
  readingMinutes: number
  /** Markdown body without the frontmatter. */
  body: string
}

export class JournalEntryError extends Error {
  constructor(source: string, message: string) {
    super(`${source}: ${message}`)
    this.name = 'JournalEntryError'
  }
}

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/
const WORDS_PER_MINUTE = 200

/** `2026-12-07-the-future.md` → `the-future`; a leading date in the file name is optional. */
export function slugFromFileName(fileName: string): string {
  const base = fileName.split('/').pop()?.replace(/\.md$/i, '') ?? ''
  return base.replace(/^\d{4}-\d{2}-\d{2}-/, '')
}

function isValidDate(value: string): boolean {
  const match = DATE.exec(value)
  if (!match) return false
  const [year, month, day] = match.slice(1).map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

function normalizeDate(value: unknown): string | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10)
  if (typeof value === 'string' && isValidDate(value.trim())) return value.trim()
  return null
}

/** Minutes to read the Markdown body at 200 words per minute; at least 1. */
export function readingMinutes(markdown: string): number {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|~-]/g, ' ')
  const words = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))
}

function requireString(source: string, data: Record<string, unknown>, key: string): string {
  const value = data[key]
  if (typeof value !== 'string' || value.trim() === '') throw new JournalEntryError(source, `"${key}" is required.`)
  return value.trim()
}

function optionalString(source: string, data: Record<string, unknown>, key: string): string | undefined {
  const value = data[key]
  if (value === undefined || value === null) return undefined
  if (typeof value !== 'string' || value.trim() === '') throw new JournalEntryError(source, `"${key}" must be a non-empty string.`)
  return value.trim()
}

function optionalBoolean(source: string, data: Record<string, unknown>, key: string): boolean {
  const value = data[key]
  if (value === undefined || value === null) return false
  if (typeof value !== 'boolean') throw new JournalEntryError(source, `"${key}" must be true or false.`)
  return value
}

/** Parses one Markdown file with YAML frontmatter; throws `JournalEntryError` with the file name on invalid data. */
export function parseJournalEntry(source: string, raw: string): JournalEntry {
  const match = FRONTMATTER.exec(raw.replace(/^﻿/, ''))
  if (!match) throw new JournalEntryError(source, 'Missing YAML frontmatter between --- lines.')

  let data: unknown
  try {
    data = parseYaml(match[1])
  } catch (cause) {
    throw new JournalEntryError(source, `Invalid YAML frontmatter (${cause instanceof Error ? cause.message : String(cause)}).`)
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new JournalEntryError(source, 'Frontmatter must be a YAML mapping.')
  const fields = data as Record<string, unknown>

  const slug = optionalString(source, fields, 'slug') ?? slugFromFileName(source)
  if (!SLUG.test(slug)) throw new JournalEntryError(source, `Slug "${slug}" must use lowercase letters, numbers, and single hyphens.`)

  const date = normalizeDate(fields.date)
  if (!date) throw new JournalEntryError(source, '"date" must be a real date in YYYY-MM-DD format.')

  const category = fields.category
  if (!isJournalCategoryId(category)) {
    throw new JournalEntryError(source, `"category" must be one of: ${JOURNAL_CATEGORIES.map((item) => item.id).join(', ')}.`)
  }

  const tagsValue = fields.tags ?? []
  if (!Array.isArray(tagsValue) || tagsValue.some((tag) => typeof tag !== 'string' || tag.trim() === '')) {
    throw new JournalEntryError(source, '"tags" must be a list of non-empty strings.')
  }
  const tags = [...new Set(tagsValue.map((tag: string) => tag.trim().toLowerCase()))]

  const cover = optionalString(source, fields, 'cover')
  const coverAlt = optionalString(source, fields, 'coverAlt')
  if (cover && !cover.startsWith('/')) throw new JournalEntryError(source, '"cover" must be a same-origin path starting with /.')
  if (cover && !coverAlt) throw new JournalEntryError(source, '"coverAlt" is required when "cover" is set.')

  const body = match[2].trim()
  return {
    slug,
    title: requireString(source, fields, 'title'),
    date,
    category,
    tags,
    excerpt: requireString(source, fields, 'excerpt'),
    cover,
    coverAlt,
    featured: optionalBoolean(source, fields, 'featured'),
    draft: optionalBoolean(source, fields, 'draft'),
    readingMinutes: readingMinutes(body),
    body,
  }
}

/**
 * Parses every file, drops drafts unless `includeDrafts`, and sorts newest first (title breaks ties).
 * Throws when two entries share a slug.
 */
export function buildJournal(files: Record<string, string>, { includeDrafts = false } = {}): JournalEntry[] {
  const entries = Object.entries(files).map(([source, raw]) => parseJournalEntry(source, raw))
  const seen = new Map<string, string>()
  Object.keys(files).forEach((source, index) => {
    const { slug } = entries[index]
    const previous = seen.get(slug)
    if (previous) throw new JournalEntryError(source, `Slug "${slug}" is already used by ${previous}.`)
    seen.set(slug, source)
  })
  return entries
    .filter((entry) => includeDrafts || !entry.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
}

/** The featured entry: the newest with `featured: true` (entries are sorted newest first). */
export function pickFeatured(entries: readonly JournalEntry[]): JournalEntry | null {
  return entries.find((entry) => entry.featured) ?? null
}

export interface JournalFilter {
  category?: string | null
  tag?: string | null
  query?: string | null
}

/** Case-insensitive search over title, excerpt, category name, and tags; every word must match. */
export function filterJournal(entries: readonly JournalEntry[], { category, tag, query }: JournalFilter): JournalEntry[] {
  const words = (query ?? '').toLowerCase().split(/\s+/).filter(Boolean)
  const normalizedTag = tag?.trim().toLowerCase()
  return entries.filter((entry) => {
    if (category && entry.category !== category) return false
    if (normalizedTag && !entry.tags.includes(normalizedTag)) return false
    if (words.length === 0) return true
    const haystack = [entry.title, entry.excerpt, journalCategoryName(entry.category), ...entry.tags].join(' ').toLowerCase()
    return words.every((word) => haystack.includes(word))
  })
}

/** Newer and older neighbours of an entry in a newest-first list. */
export function adjacentEntries(entries: readonly JournalEntry[], slug: string): { newer: JournalEntry | null; older: JournalEntry | null } {
  const index = entries.findIndex((entry) => entry.slug === slug)
  if (index === -1) return { newer: null, older: null }
  return { newer: entries[index - 1] ?? null, older: entries[index + 1] ?? null }
}

/** Up to `limit` other entries, ranked by shared category then shared tags, newest first on ties. */
export function relatedEntries(entries: readonly JournalEntry[], current: JournalEntry, limit = 3): JournalEntry[] {
  return entries
    .filter((entry) => entry.slug !== current.slug)
    .map((entry, index) => ({
      entry,
      index,
      score: (entry.category === current.category ? 2 : 0) + entry.tags.filter((tag) => current.tags.includes(tag)).length,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ entry }) => entry)
}

/** `2026-12-07` → `December 7, 2026`, without timezone shifts. */
export function formatJournalDate(date: string): string {
  const [year, month, day] = date.split('-').map(Number)
  return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, day)))
}
