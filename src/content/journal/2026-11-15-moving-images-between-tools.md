---
title: Moving Images Between Tools
date: 2026-11-15
category: development
tags: [images, send-to, clipboard]
excerpt: How image results now travel from one tool to the next as lossless PNGs, without ever touching storage.
cover: /journal/moving-images-between-tools/cover.svg
coverAlt: Abstract teal and indigo gradient with outlined cards
---

A common image task takes more than one tool: remove the background, crop the result, then resize it for a favicon. Until now that meant downloading a file after every step and choosing it again on the next page.

Image results now have a **Send to** button. Pick the next tool and the result opens there right away.

![Remove Background, Crop, and Resize chained together](/journal/moving-images-between-tools/cover.svg)

## How it works

The sending page renders its result as a PNG and keeps it in memory. The receiving page picks it up when it opens:

```ts
const handoff = sendImage(file, 'Remove Background', '/images/crop')
navigate('/images/crop')
```

A few decisions shaped the design:

- **PNG between steps.** Every hop is lossless, so quality does not degrade along the chain.
- **Memory only.** The image is never written to `localStorage` or IndexedDB. Reloading the page drops it.
- **No surprise format changes.** Image Resize warns you when a transparent image would be exported as JPEG.

## Pasting images

Every image tool also accepts an image pasted with Ctrl/Cmd+V. If the clipboard holds text instead of an image, the page tells you rather than silently doing nothing.
