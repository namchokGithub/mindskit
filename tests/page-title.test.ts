import assert from 'node:assert/strict'
import test from 'node:test'

import { tools } from '../src/config/tools.ts'
import { APP_TITLE, pageTitle, withAppTitle } from '../src/lib/page-title.ts'

test('home uses the bare app title', () => {
  assert.equal(pageTitle('/', tools), APP_TITLE)
})

test('every catalog tool gets its own title', () => {
  for (const tool of tools) {
    assert.equal(pageTitle(tool.path, tools), `${tool.name} · MindsKit`)
  }
})

test('static pages and trailing slashes resolve', () => {
  assert.equal(pageTitle('/journal', tools), 'Journal · MindsKit')
  assert.equal(pageTitle('/privacy/', tools), 'Privacy · MindsKit')
  assert.equal(pageTitle('/license', tools), 'License · MindsKit')
})

test('journal articles are left to the article page', () => {
  assert.equal(pageTitle('/journal/some-article', tools), null)
})

test('unknown routes read as not found', () => {
  assert.equal(pageTitle('/nope', tools), 'Page not found · MindsKit')
  assert.equal(withAppTitle('X'), 'X · MindsKit')
})
