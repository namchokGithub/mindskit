export const CLIPBOARD_NOT_IMAGE_MESSAGE = 'Clipboard does not contain an image.'

type ClipboardItemLike = Pick<DataTransferItem, 'kind' | 'type' | 'getAsFile'>

/** First image file in the clipboard items, or null when the clipboard holds no image (text, links, other files). */
export function extractImageFileFromClipboard(items: readonly ClipboardItemLike[]): File | null {
  for (const item of items) {
    if (item.kind === 'file' && item.type.startsWith('image/')) {
      const file = item.getAsFile()
      if (file) return file
    }
  }
  return null
}

const pad = (value: number) => String(value).padStart(2, '0')

function extensionForType(type: string): string {
  const subtype = type.split('/')[1]?.split(/[+;]/)[0]?.toLowerCase() || 'png'
  return subtype === 'jpeg' ? 'jpg' : subtype
}

/** `pasted-image-YYYYMMDD-HHmmss.<ext>` in local time. */
export function pastedImageFileName(type: string, date: Date): string {
  const day = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`
  const time = `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  return `pasted-image-${day}-${time}.${extensionForType(type)}`
}

/** Browsers name pasted bitmaps `image.png`; a copied file from the file manager keeps its real name. */
function hasGenericName(name: string): boolean {
  return name === '' || /^image\.[a-z0-9]+$/i.test(name)
}

/** Image file from a paste, renamed with a timestamp when the browser gave it a generic name. */
export function readPastedImage(items: readonly ClipboardItemLike[], now: Date = new Date()): File | null {
  const file = extractImageFileFromClipboard(items)
  if (!file || !hasGenericName(file.name)) return file
  return new File([file], pastedImageFileName(file.type, now), { type: file.type, lastModified: file.lastModified })
}

/** True when a paste lands in a text field, so the page must leave it alone. */
export function isEditableTarget(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null
  return element?.tagName === 'INPUT' || element?.tagName === 'TEXTAREA' || element?.tagName === 'SELECT' || Boolean(element?.isContentEditable)
}
