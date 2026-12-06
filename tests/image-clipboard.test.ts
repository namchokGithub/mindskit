import assert from 'node:assert/strict'
import { test } from 'node:test'

import { extractImageFileFromClipboard, isEditableTarget, pastedImageFileName, readPastedImage } from '../src/features/images/clipboard.ts'

const text = { kind: 'string', type: 'text/plain', getAsFile: () => null }
const fileItem = (file: File) => ({ kind: 'file', type: file.type, getAsFile: () => file })

test('extractImageFileFromClipboard returns the first image file, or null when none is present', () => {
  const imageFile = new File(['x'], 'shot.png', { type: 'image/png' })
  assert.equal(extractImageFileFromClipboard([text, fileItem(imageFile)]), imageFile)
  assert.equal(extractImageFileFromClipboard([text]), null)
  assert.equal(extractImageFileFromClipboard([fileItem(new File(['%PDF'], 'doc.pdf', { type: 'application/pdf' }))]), null)
  assert.equal(extractImageFileFromClipboard([]), null)
})

test('pastedImageFileName uses a local timestamp and the image type', () => {
  const date = new Date(2026, 0, 5, 9, 7, 3)
  assert.equal(pastedImageFileName('image/png', date), 'pasted-image-20260105-090703.png')
  assert.equal(pastedImageFileName('image/jpeg', date), 'pasted-image-20260105-090703.jpg')
  assert.equal(pastedImageFileName('image/svg+xml', date), 'pasted-image-20260105-090703.svg')
})

test('readPastedImage renames generic browser names and keeps real file names', () => {
  const date = new Date(2026, 11, 7, 14, 30, 0)
  const generic = readPastedImage([fileItem(new File(['x'], 'image.png', { type: 'image/png' }))], date)
  assert.equal(generic?.name, 'pasted-image-20261207-143000.png')
  assert.equal(generic?.type, 'image/png')
  const copied = new File(['x'], 'holiday.jpg', { type: 'image/jpeg' })
  assert.equal(readPastedImage([fileItem(copied)], date), copied)
  assert.equal(readPastedImage([text], date), null)
})

test('isEditableTarget skips text fields so pasting text still works there', () => {
  assert.equal(isEditableTarget({ tagName: 'INPUT' } as unknown as EventTarget), true)
  assert.equal(isEditableTarget({ tagName: 'TEXTAREA' } as unknown as EventTarget), true)
  assert.equal(isEditableTarget({ tagName: 'DIV', isContentEditable: true } as unknown as EventTarget), true)
  assert.equal(isEditableTarget({ tagName: 'BODY', isContentEditable: false } as unknown as EventTarget), false)
  assert.equal(isEditableTarget(null), false)
})
