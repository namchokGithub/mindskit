import { ArrowRight, History, Search, SearchX, ShieldCheck } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { CompactArticleCard, JOURNAL_PATH } from '@/components/journal/journal-ui'
import { useQuickActionsState } from '@/components/layout/quick-actions'
import { EmptyState } from '@/components/tool/workspace'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { categories, tools } from '@/config/tools'
import type { JournalEntry } from '@/features/journal/entries'
import { filterTools } from '@/lib/tool-filter'
import type { ToolDefinition } from '@/types/tool'

export function HomePage() {
  const { hash, key } = useLocation()
  // The filter belongs to one visit: any navigation (including a header category link to /#id) gives a new
  // location key, which resets the filter so the target section is rendered before the scroll effect runs.
  const [filter, setFilter] = useState({ query: '', key })
  const query = filter.key === key ? filter.query : ''
  const setQuery = (nextQuery: string) => setFilter({ query: nextQuery, key })
  const quickActions = useQuickActionsState()
  const [latestArticle, setLatestArticle] = useState<JournalEntry | null>(null)

  const matchingTools = useMemo(() => filterTools(tools, categories, query), [query])
  const visibleCategories = categories
    .map((category) => ({ category, tools: matchingTools.filter((tool) => tool.category === category.id) }))
    .filter((group) => group.tools.length > 0)
  const recentTools = quickActions.recent
    .map((id) => tools.find((tool) => tool.id === id))
    .filter((tool): tool is ToolDefinition => Boolean(tool))
  const filtering = query.trim().length > 0

  // Article bodies stay out of the main bundle: the Journal content chunk loads after Home renders.
  useEffect(() => {
    let active = true
    import('@/features/journal/content')
      .then(({ journalEntries }) => {
        if (active) setLatestArticle(journalEntries.find((entry) => !entry.draft) ?? null)
      })
      .catch((error: unknown) => console.error('Could not load the latest Journal article.', error))
    return () => {
      active = false
    }
  }, [])

  // Scroll to the category named in the hash on mount and on every in-app hash navigation
  // (the location key changes even when the same category link is clicked again).
  useEffect(() => {
    if (!hash) return
    const target = document.getElementById(decodeURIComponent(hash.slice(1)))
    if (!target) return
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' })
  }, [hash, key])

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">MindsKit</h1>
        <p className="text-base text-muted-foreground">Simple tools for everyday development.</p>
        <div className="flex items-center gap-2 rounded-md border border-border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0 text-primary" />
          Your data is processed in your browser. Only README Builder badge previews load images from img.shields.io.
        </div>
        <label className="relative block w-full sm:max-w-md">
          <span className="sr-only">Filter tools</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter tools…"
            className="h-10 w-full rounded-lg border border-input bg-background py-1 pr-3 pl-9 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/50"
          />
        </label>
      </section>

      {!filtering && recentTools.length > 0 && (
        <section aria-labelledby="recent-tools" className="space-y-3">
          <h2 id="recent-tools" className="flex items-center gap-1.5 text-sm font-semibold tracking-wide text-muted-foreground uppercase">
            <History className="size-3.5" aria-hidden="true" />
            Recent
          </h2>
          <div className="flex flex-wrap gap-2">
            {recentTools.map((tool) => (
              <Link
                key={tool.id}
                to={tool.path}
                className="flex min-h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground transition-colors outline-none hover:border-primary/50 hover:bg-accent/40 focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
              >
                <tool.icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                {tool.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <p className="sr-only" role="status">
        {filtering ? `${matchingTools.length} ${matchingTools.length === 1 ? 'tool' : 'tools'} found` : ''}
      </p>

      {visibleCategories.length === 0 && (
        <EmptyState
          icon={SearchX}
          title="No tools found"
          hint="Try a different word."
          action={<Button type="button" variant="outline" size="sm" onClick={() => setQuery('')}>Clear filter</Button>}
        />
      )}

      {visibleCategories.map(({ category, tools: categoryTools }) => (
        <section key={category.id} id={category.id} className="scroll-mt-20 space-y-3">
          <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
            {category.name}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {categoryTools.map((tool) => (
              <Link key={tool.id} to={tool.path} className="group rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                <Card className="h-full transition-[transform,border-color,background-color,box-shadow] duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/50 group-hover:bg-accent/40 group-hover:shadow-md group-focus-visible:border-primary/60 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between gap-2 text-base">
                      <span className="flex min-w-0 items-center gap-2">
                        <tool.icon className="size-4 shrink-0 text-primary" />
                        <span className="truncate">{tool.name}</span>
                        {tool.comingSoon && (
                          <Badge variant="secondary" className="shrink-0 text-[10px]">
                            Soon
                          </Badge>
                        )}
                        {tool.isNew && (
                          <Badge className="shrink-0 text-[10px]">New</Badge>
                        )}
                      </span>
                      <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{tool.description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {!filtering && latestArticle && (
        <section aria-labelledby="latest-journal" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="latest-journal" className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
              Latest from the Journal
            </h2>
            <Link
              to={JOURNAL_PATH}
              className="-mr-2 inline-flex min-h-9 items-center gap-1 rounded-md px-2 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
            >
              View all<span className="sr-only"> Journal articles</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <CompactArticleCard entry={latestArticle} />
        </section>
      )}
    </div>
  )
}
