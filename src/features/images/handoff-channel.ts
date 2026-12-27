/**
 * Sends a handed-off image to an image tool opened in a new tab.
 *
 * The sending tab keeps the file in memory and answers over a same-origin `BroadcastChannel`; the new tab
 * opens at `<path>?handoff=<id>` and asks for that id. Nothing is written to storage: if the sending tab is
 * closed (or the offer expires) before the new tab asks, the image is gone and must be sent again.
 */

export const HANDOFF_CHANNEL = 'mindskit:image-handoff'
export const HANDOFF_PARAM = 'handoff'

/** How long a sending tab keeps an unclaimed image. */
const OFFER_TTL_MS = 2 * 60 * 1000
/** How long a receiving tab waits for the sending tab (it may still be preparing the PNG). */
const REQUEST_TIMEOUT_MS = 30 * 1000
const REQUEST_RETRY_MS = 500

type HandoffMessage =
  | { type: 'request'; id: string }
  | { type: 'image'; id: string; file: File; from: string }
  | { type: 'unavailable'; id: string }
  | { type: 'received'; id: string }

export function handoffUrl(path: string, id: string): string {
  return `${path}?${HANDOFF_PARAM}=${encodeURIComponent(id)}`
}

/**
 * Offers the image with `id` until a tab receives it, `file` resolves to null or fails, or the offer
 * expires. Returns a function that withdraws the offer.
 */
export function offerImage(
  id: string,
  file: Promise<File | null>,
  from: string,
  ttlMs = OFFER_TTL_MS,
): () => void {
  const channel = new BroadcastChannel(HANDOFF_CHANNEL)
  let ready: File | null | undefined
  let closed = false

  const close = () => {
    if (closed) return
    closed = true
    clearTimeout(expiry)
    channel.close()
  }
  const answer = () => {
    if (closed || ready === undefined) return
    channel.postMessage(
      ready ? ({ type: 'image', id, file: ready, from } satisfies HandoffMessage) : ({ type: 'unavailable', id } satisfies HandoffMessage),
    )
    if (!ready) close()
  }

  channel.onmessage = (event: MessageEvent<HandoffMessage>) => {
    if (event.data?.id !== id) return
    if (event.data.type === 'request') answer()
    else if (event.data.type === 'received') close()
  }
  const expiry = setTimeout(close, ttlMs)

  file.then(
    (value) => {
      ready = value
      answer()
    },
    () => {
      ready = null
      answer()
    },
  )
  return close
}

/** Asks the sending tab for the image with `id`. Rejects if it is unavailable or nobody answers in time. */
export function requestImage(
  id: string,
  { timeoutMs = REQUEST_TIMEOUT_MS, signal }: { timeoutMs?: number; signal?: AbortSignal } = {},
): Promise<{ file: File; from: string }> {
  return new Promise((resolve, reject) => {
    const channel = new BroadcastChannel(HANDOFF_CHANNEL)
    const finish = (settle: () => void) => {
      clearInterval(retry)
      clearTimeout(timeout)
      signal?.removeEventListener('abort', onAbort)
      channel.close()
      settle()
    }
    const onAbort = () => finish(() => reject(new DOMException('Aborted', 'AbortError')))

    channel.onmessage = (event: MessageEvent<HandoffMessage>) => {
      const message = event.data
      if (message?.id !== id) return
      if (message.type === 'image') {
        channel.postMessage({ type: 'received', id } satisfies HandoffMessage)
        finish(() => resolve({ file: message.file, from: message.from }))
      } else if (message.type === 'unavailable') {
        finish(() => reject(new Error('The image is no longer available.')))
      }
    }

    const ask = () => channel.postMessage({ type: 'request', id } satisfies HandoffMessage)
    // Ask again until answered: the sender may still be preparing the PNG, or not listening yet.
    const retry = setInterval(ask, REQUEST_RETRY_MS)
    const timeout = setTimeout(() => finish(() => reject(new Error('The sending tab did not answer.'))), timeoutMs)
    if (signal?.aborted) return onAbort()
    signal?.addEventListener('abort', onAbort)
    ask()
  })
}
