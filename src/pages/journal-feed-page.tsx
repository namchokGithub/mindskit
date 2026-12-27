import { NotebookPen, Search, X } from 'lucide-react'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

import { ArticleCard, FeaturedArticle } from '@/components/journal/journal-ui'
import { EmptyState, ToolPage } from '@/components/tool/workspace'
import { Button } from '@/components/ui/button'
import { JOURNAL_CATEGORIES, isJournalCategoryId } from '@/features/journal/categories'
import { journalEntries } from '@/features/journal/content'
import { filterJournal, pickFeatured } from '@/features/journal/entries'
import { cn } from '@/lib/utils'

const chipClass =
  'inline-flex min-h-9 shrink-0 items-center rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'

export function JournalFeedPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryParam = searchParams.get('category')
  const category = isJournalCategoryId(categoryParam) ? categoryParam : null
  const tag = searchParams.get('tag')?.trim().toLowerCase() || null
  const query = searchParams.get('q') ?? ''

  const updateParams = (changes: Record<string, string | null>) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value)
          else next.delete(key)
        }
        return next
      },
      { replace: true },
    )
  }

  const isFiltering = Boolean(category || tag || query.trim())
  const featured = useMemo(() => (isFiltering ? null : pickFeatured(journalEntries)), [isFiltering])
  const results = useMemo(
    () => filterJournal(journalEntries, { category, tag, query }).filter((entry) => entry.slug !== featured?.slug),
    [category, tag, query, featured],
  )

  return (
    <ToolPage className="mx-auto w-full max-w-[1120px] gap-6 lg:h-auto">
      <header className="flex flex-col items-center gap-2 pt-2 text-center sm:pt-6">
        <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">The story behind the tools</p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">MindsKit Journal</h1>
        <p className="max-w-xl text-sm text-pretty text-muted-foreground sm:text-base">Updates, ideas, and stories behind the tools we build.</p>
      </header>

      <div className="flex flex-col gap-3">
        <label className="relative mx-auto block w-full max-w-md">
          <span className="sr-only">Search articles</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => updateParams({ q: event.target.value || null })}
            placeholder="Search articles…"
            className="h-10 w-full rounded-full border border-input bg-background py-1 pr-3 pl-9 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/50"
          />
        </label>

        <nav aria-label="Categories" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="flex w-max gap-2 sm:mx-auto sm:w-auto sm:flex-wrap sm:justify-center">
            {[{ id: null, name: 'All' }, ...JOURNAL_CATEGORIES].map((item) => {
              const active = category === item.id
              return (
                <button
                  key={item.id ?? 'all'}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateParams({ category: item.id })}
                  className={cn(
                    chipClass,
                    active ? 'border-primary-strong bg-primary-strong text-primary-strong-foreground' : 'border-border bg-card text-muted-foreground hover:border-ring/50 hover:text-foreground',
                  )}
                >
                  {item.name}
                </button>
              )
            })}
          </div>
        </nav>

        {tag && (
          <div className="flex justify-center">
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 py-0.5 pr-1 pl-3 text-xs text-muted-foreground">
              Tagged #{tag}
              <Button type="button" size="icon-xs" variant="ghost" onClick={() => updateParams({ tag: null })} aria-label="Remove tag filter">
                <X />
              </Button>
            </span>
          </div>
        )}
      </div>

      {/* Always mounted so screen readers announce count changes; visible only while filtering. */}
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">
        {isFiltering ? `${results.length} ${results.length === 1 ? 'article' : 'articles'}` : ''}
      </p>

      {featured && <FeaturedArticle entry={featured} />}

      {results.length > 0 ? (
        <section aria-label={isFiltering ? 'Matching articles' : 'Latest articles'} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((entry) => (
            <ArticleCard key={entry.slug} entry={entry} />
          ))}
        </section>
      ) : (
        !featured && (
          <EmptyState
            icon={NotebookPen}
            title={isFiltering ? 'No articles match' : 'No articles yet'}
            hint={isFiltering ? 'Try another category or search term.' : 'New articles will appear here.'}
            action={
              isFiltering ? (
                <Button type="button" size="sm" variant="outline" onClick={() => updateParams({ category: null, tag: null, q: null })}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        )
      )}
    </ToolPage>
  )
}
