import assert from 'node:assert/strict'
import test from 'node:test'

import { handoffUrl, offerImage, requestImage } from '../src/features/images/handoff-channel.ts'

const png = () => new File([new Uint8Array([1, 2, 3])], 'cropped.png', { type: 'image/png' })

test('handoffUrl puts the id in the query string', () => {
  assert.equal(handoffUrl('/images/crop', 'a b'), '/images/crop?handoff=a%20b')
})

test('a new tab receives the offered image', async () => {
  const close = offerImage('id-1', Promise.resolve(png()), 'Image Crop')
  try {
    const { file, from } = await requestImage('id-1', { timeoutMs: 2000 })
    assert.equal(from, 'Image Crop')
    assert.equal(file.name, 'cropped.png')
    assert.equal(file.type, 'image/png')
    assert.deepEqual([...new Uint8Array(await file.arrayBuffer())], [1, 2, 3])
  } finally {
    close()
  }
})

test('the receiver waits while the sender is still preparing the file', async () => {
  let resolveFile!: (file: File) => void
  const close = offerImage('id-2', new Promise<File>((resolve) => (resolveFile = resolve)), 'Resize')
  try {
    const received = requestImage('id-2', { timeoutMs: 2000 })
    setTimeout(() => resolveFile(png()), 50)
    assert.equal((await received).from, 'Resize')
  } finally {
    close()
  }
})

test('a cancelled send is reported as unavailable', async () => {
  const close = offerImage('id-3', Promise.resolve(null), 'Resize')
  try {
    await assert.rejects(requestImage('id-3', { timeoutMs: 2000 }), /no longer available/)
  } finally {
    close()
  }
})

test('a request for an unknown or withdrawn image times out', async () => {
  const close = offerImage('id-4', Promise.resolve(png()), 'Resize')
  close()
  await assert.rejects(requestImage('id-4', { timeoutMs: 100 }), /did not answer/)
  await assert.rejects(requestImage('other', { timeoutMs: 100 }), /did not answer/)
})

test('an aborted request rejects', async () => {
  const controller = new AbortController()
  const pending = requestImage('id-5', { timeoutMs: 2000, signal: controller.signal })
  controller.abort()
  await assert.rejects(pending, { name: 'AbortError' })
})
