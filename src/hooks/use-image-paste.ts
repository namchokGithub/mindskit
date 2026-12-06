import { useEffect, useRef } from 'react'

import { isEditableTarget, readPastedImage } from '@/features/images/clipboard'

/**
 * Ctrl/Cmd+V anywhere on the page (outside text fields) loads a pasted image with `onImage`;
 * a paste without an image calls `onNotImage`. Pastes are ignored while `enabled` is false.
 */
export function useImagePaste(onImage: (file: File) => void, onNotImage: () => void, enabled = true) {
  const handlersRef = useRef({ onImage, onNotImage, enabled })

  useEffect(() => {
    handlersRef.current = { onImage, onNotImage, enabled }
  })

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      if (!handlersRef.current.enabled || isEditableTarget(event.target)) return
      const file = readPastedImage(Array.from(event.clipboardData?.items ?? []))
      if (!file) {
        handlersRef.current.onNotImage()
        return
      }
      event.preventDefault()
      handlersRef.current.onImage(file)
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [])
}
