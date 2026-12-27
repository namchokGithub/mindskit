import assert from 'node:assert/strict'
import test from 'node:test'

import { categories, tools } from '../src/config/tools.ts'
import { filterTools } from '../src/lib/tool-filter.ts'

const sample = [
  { id: 'a', name: 'JSON Formatter', description: 'Beautify JSON.', category: 'json' },
  { id: 'b', name: 'Crop', description: 'Crop an image.', category: 'images' },
]
const sampleCategories = [
  { id: 'json', name: 'JSON' },
  { id: 'images', name: 'Images' },
]

test('an empty or blank query returns every tool', () => {
  assert.equal(filterTools(sample, sampleCategories, '').length, 2)
  assert.equal(filterTools(sample, sampleCategories, '   ').length, 2)
})

test('matches name, description, and category name case-insensitively', () => {
  assert.deepEqual(filterTools(sample, sampleCategories, 'FORMAT').map((tool) => tool.id), ['a'])
  assert.deepEqual(filterTools(sample, sampleCategories, 'beautify').map((tool) => tool.id), ['a'])
  assert.deepEqual(filterTools(sample, sampleCategories, 'images').map((tool) => tool.id), ['b'])
})

test('every word must match', () => {
  assert.deepEqual(filterTools(sample, sampleCategories, 'json crop'), [])
  assert.deepEqual(filterTools(sample, sampleCategories, 'crop image').map((tool) => tool.id), ['b'])
})

test('finds real catalog tools', () => {
  assert.ok(filterTools(tools, categories, 'jwt').some((tool) => tool.id === 'jwt-decoder' || tool.path === '/encode-decode/jwt'))
})
