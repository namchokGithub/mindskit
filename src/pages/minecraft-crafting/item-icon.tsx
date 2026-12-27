import { Package } from 'lucide-react'

import type { McItem } from '@/features/minecraft/crafting'

/** Pixel-art item texture from the bundled data, or a package icon when the item has none. */
export function ItemIcon({ item, size = 24 }: { item: McItem | undefined; size?: number }) {
  if (!item?.texture) return <Package aria-hidden="true" className="shrink-0 text-muted-foreground" style={{ width: size, height: size }} />
  return <img src={`/data/minecraft/textures/${item.texture}`} alt="" width={size} height={size} loading="lazy" className="shrink-0 [image-rendering:pixelated]" />
}
