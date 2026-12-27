import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { clearImageHandoff, peekImageHandoff } from '@/features/images/handoff'
import { HANDOFF_PARAM, requestImage } from '@/features/images/handoff-channel'

/**
 * Loads an image sent from another image tool when the page opens: from the sending tab when the page was
 * opened in a new tab (`?handoff=<id>`), or from memory when it was opened in the same tab.
 * `receive` gets the file (usually the page's handleFile); `receivedFrom` names the sending tool until
 * `dismiss()` is called (when the user picks another image or clears the page).
 */
export function useImageHandoff(path: string, receive: (file: File) => unknown) {
  const [receivedFrom, setReceivedFrom] = useState<string | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const handoffId = searchParams.get(HANDOFF_PARAM)
  const receiveRef = useRef(receive)
  // Declared before the loading effects, so it runs first and the latest handler is used.
  useEffect(() => {
    receiveRef.current = receive
  })

  useEffect(() => {
    const handoff = peekImageHandoff(path)
    if (!handoff) return
    let cancelled = false
    void Promise.resolve(receiveRef.current(handoff.file)).finally(() => {
      if (!cancelled) clearImageHandoff(handoff.id)
    })
    setReceivedFrom(handoff.from)
    return () => {
      cancelled = true
    }
  }, [path])

  useEffect(() => {
    if (!handoffId) return
    const controller = new AbortController()
    // The id is single-use: drop it from the URL once settled so a reload does not ask again.
    const dropParam = () =>
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current)
          next.delete(HANDOFF_PARAM)
          return next
        },
        { replace: true },
      )
    requestImage(handoffId, { signal: controller.signal }).then(
      ({ file, from }) => {
        dropParam()
        setReceivedFrom(from)
        void receiveRef.current(file)
      },
      (cause: unknown) => {
        if (controller.signal.aborted) return
        dropParam()
        console.error('[image-handoff]', cause)
        toast.error('Could not receive the image. Send it again from the tab that has it.')
      },
    )
    return () => controller.abort()
  }, [handoffId, setSearchParams])

  const dismiss = useCallback(() => setReceivedFrom(null), [])
  return { receivedFrom, dismiss }
}
