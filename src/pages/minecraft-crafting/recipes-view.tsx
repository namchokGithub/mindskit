import { ArrowRight, Flame } from 'lucide-react'

import { RECIPE_TYPE_LABELS, type McItem, type RecipeCard } from '@/features/minecraft/crafting'
import { ItemIcon } from '@/pages/minecraft-crafting/item-icon'
import { cn } from '@/lib/utils'

const FURNACE_TYPES = new Set(['smelting', 'blasting', 'smoking', 'campfire'])

function Slot({ name, item, displayName, large = false }: { name: string | null; item: McItem | undefined; displayName: string | null; large?: boolean }) {
  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-md border border-border bg-muted/60 shadow-[inset_0_1px_2px_rgb(0_0_0/0.12)]',
        large ? 'size-14' : 'size-11',
      )}
      title={displayName ?? undefined}
    >
      {name && <ItemIcon item={item} size={large ? 36 : 28} />}
    </div>
  )
}

/** Each crafting step of the plan as its station shows it: 3×3 table, furnace, stonecutter, or smithing table. */
export function RecipesView({
  cards,
  itemByName,
  displayName,
}: {
  cards: RecipeCard[]
  itemByName: Map<string, McItem>
  displayName: (name: string) => string
}) {
  if (cards.length === 0) return <p className="text-sm text-muted-foreground">Nothing needs crafting: everything is gathered or covered by your inventory.</p>

  return (
    <ol className="grid items-start gap-3 animate-in fade-in duration-200 motion-reduce:animate-none sm:grid-cols-2">
      {cards.map((card, step) => {
        const type = card.recipe.type
        const inputs = card.slots
          .map((name, slot) => ({ name, slot }))
          .filter((entry): entry is { name: string; slot: number } => entry.name !== null)
        const label = `Step ${step + 1}: ${displayName(card.name)} with ${RECIPE_TYPE_LABELS[type].toLowerCase()}, ${card.crafts} ${card.crafts === 1 ? 'time' : 'times'}, makes ${card.produced}. Inputs: ${[...new Set(inputs.map((entry) => displayName(entry.name)))].join(', ')}.`
        return (
          <li key={card.name} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="min-w-0 truncate text-sm font-medium">
                <span className="mr-1.5 text-muted-foreground tabular-nums">{step + 1}.</span>
                {displayName(card.name)}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">{RECIPE_TYPE_LABELS[type]}</span>
            </div>
            <p className="sr-only">{label}</p>
            <div aria-hidden="true" className="flex items-center justify-center gap-3">
              {type === 'crafting' ? (
                <div className="grid grid-cols-3 gap-1">
                  {card.slots.map((name, slot) => (
                    <Slot key={slot} name={name} item={name ? itemByName.get(name) : undefined} displayName={name ? displayName(name) : null} />
                  ))}
                </div>
              ) : FURNACE_TYPES.has(type) ? (
                <div className="flex flex-col items-center gap-1">
                  <Slot name={card.slots[0]} item={itemByName.get(card.slots[0] ?? '')} displayName={card.slots[0] ? displayName(card.slots[0]) : null} />
                  <Flame className="size-5 text-primary" />
                </div>
              ) : (
                <div className="flex gap-1">
                  {card.slots.map((name, slot) => (
                    <Slot key={slot} name={name} item={name ? itemByName.get(name) : undefined} displayName={name ? displayName(name) : null} />
                  ))}
                </div>
              )}
              <ArrowRight className="size-5 shrink-0 text-muted-foreground" />
              <div className="relative">
                <Slot name={card.name} item={itemByName.get(card.name)} displayName={displayName(card.name)} large />
                {card.recipe.count > 1 && (
                  <span className="absolute right-1 bottom-0.5 text-xs font-semibold text-foreground tabular-nums [text-shadow:0_1px_0_var(--background)]">{card.recipe.count}</span>
                )}
              </div>
            </div>
            <p className="text-center text-xs text-muted-foreground tabular-nums">
              × {card.crafts.toLocaleString()} {card.crafts === 1 ? 'craft' : 'crafts'} → {card.produced.toLocaleString()}
            </p>
          </li>
        )
      })}
    </ol>
  )
}
