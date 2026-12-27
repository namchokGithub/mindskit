import { ChevronDown } from 'lucide-react'
import { useEffect, useState } from 'react'

import { goToSection } from '@/components/journal/section-link'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import type { JournalHeading } from '@/features/journal/markdown'
import { cn } from '@/lib/utils'

/** Articles with fewer headings than this have no table of contents. */
export const MIN_TOC_HEADINGS = 3

/** A heading counts as the current section once its top passes this line (px from the viewport top, below the header). */
const ACTIVE_LINE = 120

/**
 * Id of the section being read: the last heading whose top has passed `ACTIVE_LINE`.
 * The observer only signals when a heading crosses that line; the position check decides.
 */
function useActiveHeading(outline: JournalHeading[]) {
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    const headings = outline.map((heading) => document.getElementById(heading.id)).filter((element) => element !== null)
    if (headings.length === 0) return

    const update = () => {
      let current: string | null = null
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > ACTIVE_LINE + 1) break
        current = heading.id
      }
      setActiveId(current)
    }

    update()
    const observer = new IntersectionObserver(update, { rootMargin: `-${ACTIVE_LINE}px 0px 0px 0px` })
    for (const heading of headings) observer.observe(heading)
    return () => observer.disconnect()
  }, [outline])

  return activeId
}

function TocList({ outline, activeId }: { outline: JournalHeading[]; activeId?: string | null }) {
  return (
    <ol className="flex flex-col border-l border-border text-sm">
      {outline.map((heading) => {
        const active = heading.id === activeId
        return (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              aria-current={active ? 'location' : undefined}
              onClick={(event) => {
                event.preventDefault()
                goToSection(heading.id)
              }}
              className={cn(
                '-ml-px block border-l-2 py-1 pr-2 leading-snug text-pretty transition-colors duration-150 hover:text-foreground focus-visible:rounded-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none',
                heading.depth === 3 ? 'pl-6' : 'pl-3',
                active ? 'border-primary font-medium text-foreground' : 'border-transparent text-muted-foreground',
              )}
            >
              {heading.text}
            </a>
          </li>
        )
      })}
    </ol>
  )
}

/** Sticky "On this page" list for the right gutter on large screens, highlighting the section being read. */
export function ArticleTocAside({ outline }: { outline: JournalHeading[] }) {
  const activeId = useActiveHeading(outline)
  return (
    <nav aria-label="On this page" className="sticky top-20 flex max-h-[calc(100dvh-6rem)] flex-col gap-3 overflow-y-auto pb-4">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">On this page</p>
      <TocList outline={outline} activeId={activeId} />
    </nav>
  )
}

/** Collapsible "On this page" list under the article header on small screens. */
export function ArticleTocCollapsible({ outline, className }: { outline: JournalHeading[]; className?: string }) {
  return (
    <Collapsible className={cn('rounded-xl border border-border bg-card shadow-sm', className)}>
      <CollapsibleTrigger className="group/toc flex w-full items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm font-medium text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
        On this page
        <ChevronDown
          aria-hidden="true"
          className="size-4 text-muted-foreground transition-transform duration-200 group-data-[state=open]/toc:rotate-180 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
        <nav aria-label="On this page" className="px-4 pb-4">
          <TocList outline={outline} />
        </nav>
      </CollapsibleContent>
    </Collapsible>
  )
}
