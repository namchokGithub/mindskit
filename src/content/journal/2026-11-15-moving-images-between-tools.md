---
title: Moving Images Between Tools
date: 2026-11-15
category: development
tags: [images, send-to, clipboard]
excerpt: How image results now travel from one tool to the next as lossless PNGs, without ever touching storage.
---

A common image task takes more than one tool: remove the background, crop the result, then resize it for a favicon. Until now that meant downloading a file after every step and choosing it again on the next page.

Image results now have a **Send to** button. Pick the next tool and the result opens there in a new tab, while your original stays where it was.

![Image Crop with the Send to menu open, listing the other image tools](/journal/moving-images-between-tools/send-to-menu.webp "The Send to menu in Image Crop: every other image tool, each opening in a new tab.")

## How it works

The sending tab opens the next tool in a new tab, renders its result as a PNG, and keeps it in memory. The new tab asks for it over a same-origin `BroadcastChannel` and receives the file directly:

```ts
const id = crypto.randomUUID()
window.open(handoffUrl('/images/crop', id), '_blank')
offerImage(id, getFile(), 'Remove Background')
```

A few decisions shaped the design:

- **PNG between steps.** Every hop is lossless, so quality does not degrade along the chain.
- **Memory only.** The image is never written to `localStorage`, IndexedDB, or the URL. Close the original tab before the new one loads and the image is gone.
- **No surprise format changes.** Image Resize warns you when a transparent image would be exported as JPEG.

## Pasting images

Every image tool also accepts an image pasted with Ctrl/Cmd+V. If the clipboard holds text instead of an image, the page tells you rather than silently doing nothing.
