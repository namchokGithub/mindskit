import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'

import { JOURNAL_CATEGORIES } from '../src/features/journal/categories.ts'
import {
  adjacentEntries,
  buildJournal,
  filterJournal,
  formatJournalDate,
  parseJournalEntry,
  pickFeatured,
  readingMinutes,
  relatedEntries,
  slugFromFileName,
} from '../src/features/journal/entries.ts'

const article = (fields: string, body = 'Hello world.') => `---\n${fields}\n---\n\n${body}\n`
const base = 'title: Hello\ndate: 2026-12-07\ncategory: development\nexcerpt: Short summary.'

test('parseJournalEntry reads frontmatter, derives the slug, and normalizes tags', () => {
  const entry = parseJournalEntry('/src/content/journal/2026-12-07-hello-world.md', article(`${base}\ntags: [Images, images, SQL]`, '# Title\n\nBody text.'))
  assert.equal(entry.slug, 'hello-world')
  assert.equal(entry.date, '2026-12-07')
  assert.deepEqual(entry.tags, ['images', 'sql'])
  assert.equal(entry.featured, false)
  assert.equal(entry.draft, false)
  assert.equal(entry.body, '# Title\n\nBody text.')
  assert.equal(entry.readingMinutes, 1)
  assert.equal(parseJournalEntry('x.md', article(`${base}\nslug: custom-slug`)).slug, 'custom-slug')
})

test('parseJournalEntry rejects invalid frontmatter with the file name in the message', () => {
  assert.throws(() => parseJournalEntry('a.md', 'No frontmatter'), /a\.md: Missing YAML frontmatter/)
  assert.throws(() => parseJournalEntry('a.md', article(base.replace('development', 'news'))), /"category" must be one of/)
  assert.throws(() => parseJournalEntry('a.md', article(base.replace('2026-12-07', '2026-02-30'))), /"date" must be a real date/)
  assert.throws(() => parseJournalEntry('a.md', article(base.replace('title: Hello\n', ''))), /"title" is required/)
  assert.throws(() => parseJournalEntry('a.md', article(`${base}\nslug: Not A Slug`)), /Slug "Not A Slug"/)
  assert.throws(() => parseJournalEntry('a.md', article(`${base}\ncover: https://example.com/a.png\ncoverAlt: A`)), /same-origin path/)
  assert.throws(() => parseJournalEntry('a.md', article(`${base}\ncover: /journal/a.png`)), /"coverAlt" is required/)
  assert.throws(() => parseJournalEntry('a.md', article(`${base}\nfeatured: yes please`)), /"featured" must be true or false/)
  assert.throws(() => parseJournalEntry('a.md', article(`${base}\ntags: images`)), /"tags" must be a list/)
})

test('slugFromFileName drops the folder, extension, and an optional leading date', () => {
  assert.equal(slugFromFileName('/src/content/journal/2026-01-02-my-post.md'), 'my-post')
  assert.equal(slugFromFileName('my-post.md'), 'my-post')
})

test('readingMinutes counts words at 200 per minute, ignoring code blocks and image syntax', () => {
  assert.equal(readingMinutes(''), 1)
  assert.equal(readingMinutes(Array(401).fill('word').join(' ')), 3)
  assert.equal(readingMinutes(`intro\n\n\`\`\`ts\n${Array(1000).fill('code').join(' ')}\n\`\`\``), 1)
})

const files = {
  'a.md': article('title: Alpha\ndate: 2026-10-01\ncategory: development\nexcerpt: About SQL tools.\ntags: [sql]'),
  'b.md': article('title: Beta\ndate: 2026-12-01\ncategory: roadmap\nexcerpt: What is next.\ntags: [images]\nfeatured: true'),
  'c.md': article('title: Gamma\ndate: 2026-11-01\ncategory: development\nexcerpt: Image work.\ntags: [images, sql]\nfeatured: true'),
  'd.md': article('title: Delta\ndate: 2026-12-05\ncategory: community\nexcerpt: Draft post.\ndraft: true'),
}

test('buildJournal sorts newest first, hides drafts by default, and rejects duplicate slugs', () => {
  assert.deepEqual(buildJournal(files).map((entry) => entry.slug), ['b', 'c', 'a'])
  assert.deepEqual(buildJournal(files, { includeDrafts: true }).map((entry) => entry.slug), ['d', 'b', 'c', 'a'])
  assert.throws(() => buildJournal({ ...files, 'e.md': article('title: E\nslug: a\ndate: 2026-01-01\ncategory: roadmap\nexcerpt: x') }), /Slug "a" is already used by a\.md/)
})

test('pickFeatured returns the newest featured entry', () => {
  const entries = buildJournal(files)
  assert.equal(pickFeatured(entries)?.slug, 'b')
  assert.equal(pickFeatured(entries.filter((entry) => !entry.featured)), null)
})

test('filterJournal combines category, tag, and a word search over title, excerpt, category name, and tags', () => {
  const entries = buildJournal(files)
  assert.deepEqual(filterJournal(entries, { category: 'development' }).map((entry) => entry.slug), ['c', 'a'])
  assert.deepEqual(filterJournal(entries, { tag: 'Images' }).map((entry) => entry.slug), ['b', 'c'])
  assert.deepEqual(filterJournal(entries, { query: 'roadmap' }).map((entry) => entry.slug), ['b'])
  assert.deepEqual(filterJournal(entries, { query: 'image   SQL' }).map((entry) => entry.slug), ['c'])
  assert.deepEqual(filterJournal(entries, { category: 'roadmap', query: 'sql' }), [])
  assert.equal(filterJournal(entries, {}).length, 3)
})

test('adjacentEntries and relatedEntries follow the newest-first order', () => {
  const entries = buildJournal(files)
  const { newer, older } = adjacentEntries(entries, 'c')
  assert.equal(newer?.slug, 'b')
  assert.equal(older?.slug, 'a')
  assert.deepEqual(adjacentEntries(entries, 'missing'), { newer: null, older: null })
  const current = entries.find((entry) => entry.slug === 'a')!
  assert.deepEqual(relatedEntries(entries, current).map((entry) => entry.slug), ['c'])
})

test('formatJournalDate does not shift the calendar day', () => {
  assert.equal(formatJournalDate('2026-12-07'), 'December 7, 2026')
  assert.equal(formatJournalDate('2026-01-01'), 'January 1, 2026')
})

test('every bundled Journal article is valid and its cover exists', () => {
  const folder = new URL('../src/content/journal/', import.meta.url)
  const contents = Object.fromEntries(
    readdirSync(folder)
      .filter((name) => name.endsWith('.md'))
      .map((name) => [name, readFileSync(new URL(name, folder), 'utf8')]),
  )
  const entries = buildJournal(contents, { includeDrafts: true })
  assert.ok(entries.length > 0)
  for (const entry of entries) {
    assert.ok(JOURNAL_CATEGORIES.some((category) => category.id === entry.category))
    if (entry.cover) assert.doesNotThrow(() => readFileSync(new URL(`../public${entry.cover}`, import.meta.url)), `${entry.slug}: missing cover ${entry.cover}`)
  }
  assert.ok(entries.filter((entry) => entry.featured).length <= 1, 'Only one article should be featured.')
})
