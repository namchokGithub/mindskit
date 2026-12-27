import assert from 'node:assert/strict'
import { test } from 'node:test'

import { renderToStaticMarkup } from 'react-dom/server'

import { headingSlug, renderJournalMarkdown } from '../src/features/journal/markdown.ts'

const render = (markdown: string) => {
  const { content, outline } = renderJournalMarkdown(markdown)
  return { html: renderToStaticMarkup(content), outline }
}

test('headingSlug lowercases, drops punctuation, and joins words with single hyphens', () => {
  assert.equal(headingSlug('Getting Started'), 'getting-started')
  assert.equal(headingSlug('  What’s new in v1.5?  '), 'whats-new-in-v15')
  assert.equal(headingSlug('snake_case -- and  spaces'), 'snake-case-and-spaces')
  assert.equal(headingSlug('ภาษาไทย ทดสอบ'), 'ภาษาไทย-ทดสอบ')
  assert.equal(headingSlug('!!!'), 'section')
})

test('h2 and h3 get ids in document order; other levels are left out', () => {
  const { html, outline } = render('# Title\n\n## Why\n\ntext\n\n### Details\n\n#### Deep\n\n## Next steps\n')
  assert.deepEqual(outline, [
    { depth: 2, text: 'Why', id: 'why' },
    { depth: 3, text: 'Details', id: 'details' },
    { depth: 2, text: 'Next steps', id: 'next-steps' },
  ])
  assert.match(html, /<h1>Title<\/h1>/)
  assert.match(html, /<h4>Deep<\/h4>/)
})

test('repeated headings get -2, -3 suffixes, also when a suffix already exists as a heading', () => {
  const { outline } = render('## Usage\n\n## Usage\n\n### Usage\n\n## Usage 2\n')
  assert.deepEqual(
    outline.map((heading) => heading.id),
    ['usage', 'usage-2', 'usage-3', 'usage-2-2'],
  )
})

test('heading text keeps inline code, link, and emphasis text without markup', () => {
  const { outline } = render('## Use `JSON.parse` with *care*\n\n### See [the docs](https://example.com) **now**\n')
  assert.deepEqual(outline, [
    { depth: 2, text: 'Use JSON.parse with care', id: 'use-jsonparse-with-care' },
    { depth: 3, text: 'See the docs now', id: 'see-the-docs-now' },
  ])
})

test('every outline id is the id of the rendered heading', () => {
  const { html, outline } = render('## One\n\n## One\n\n### Two `x`\n\n## ไทย\n')
  const renderedIds = [...html.matchAll(/<h[23] id="([^"]+)"/g)].map((match) => match[1])
  assert.deepEqual(
    renderedIds,
    outline.map((heading) => heading.id),
  )
})

test('an image with a title renders as a figure with a caption; without a title it stays an image', () => {
  const { html } = render('![A cat](/cat.png "A sleepy cat")\n\n![A dog](/dog.png)\n\nText with ![inline](/i.png "tip") image.\n')
  assert.match(html, /<figure><img src="\/cat.png" alt="A cat"\/><figcaption>A sleepy cat<\/figcaption><\/figure>/)
  assert.match(html, /<p><img src="\/dog.png" alt="A dog"\/><\/p>/)
  assert.match(html, /<p>Text with <img src="\/i.png" alt="inline" title="tip"\/> image.<\/p>/)
})
