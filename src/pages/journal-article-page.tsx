import { ArrowLeft, ArrowRight, FileQuestion } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'

import { JournalProse } from '@/components/journal/journal-prose'
import { ArticleCard, JOURNAL_PATH, JournalEyebrow, JournalMeta, TagLink, journalArticlePath, journalFilterPath } from '@/components/journal/journal-ui'
import { ShareBar } from '@/components/journal/share-bar'
import { EmptyState, ToolPage } from '@/components/tool/workspace'
import { Button } from '@/components/ui/button'
import { journalCategoryName } from '@/features/journal/categories'
import { findJournalEntry, journalEntries } from '@/features/journal/content'
import { adjacentEntries, relatedEntries, type JournalEntry } from '@/features/journal/entries'
import { withAppTitle } from '@/lib/page-title'

function BackToJournal() {
  return (
    <Button asChild variant="ghost" size="sm" className="self-start">
      <Link to={JOURNAL_PATH}>
        <ArrowLeft />
        Journal
      </Link>
    </Button>
  )
}

function AdjacentLink({ entry, direction }: { entry: JournalEntry | null; direction: 'newer' | 'older' }) {
  if (!entry) return <div className="hidden sm:block" />
  const older = direction === 'older'
  return (
    <Link
      to={journalArticlePath(entry.slug)}
      className={`group flex flex-col gap-1 rounded-xl border border-border bg-card p-4 shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-ring/50 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none ${older ? 'sm:text-right' : ''}`}
    >
      <span className={`inline-flex items-center gap-1 text-xs text-muted-foreground ${older ? 'sm:justify-end' : ''}`}>
        {!older && <ArrowLeft className="size-3.5" aria-hidden="true" />}
        {older ? 'Older' : 'Newer'}
        {older && <ArrowRight className="size-3.5" aria-hidden="true" />}
      </span>
      <span className="text-sm font-medium text-foreground">{entry.title}</span>
    </Link>
  )
}

export function JournalArticlePage() {
  const { slug } = useParams()
  const entry = findJournalEntry(slug)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [slug])

  const title = withAppTitle(entry?.title ?? 'Article not found')
  useEffect(() => {
    document.title = title
  }, [title])

  if (!entry) {
    return (
      <ToolPage className="mx-auto w-full max-w-2xl gap-6 py-6 lg:h-auto">
        <BackToJournal />
        <EmptyState icon={FileQuestion} title="Article not found" hint="It may have been renamed or removed." />
      </ToolPage>
    )
  }

  const { newer, older } = adjacentEntries(journalEntries, entry.slug)
  const related = relatedEntries(journalEntries, entry)

  return (
    <ToolPage className="mx-auto w-full max-w-[1120px] gap-8 lg:h-auto">
      <article className="flex flex-col gap-8">
        <header className="mx-auto flex w-full max-w-[68ch] flex-col gap-4 pt-2 sm:pt-4">
          <BackToJournal />
          <Link to={journalFilterPath({ category: entry.category })} className="w-fit hover:text-foreground" aria-label={`More in ${journalCategoryName(entry.category)}`}>
            <JournalEyebrow entry={entry} />
          </Link>
          <h1 className="text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{entry.title}</h1>
          <p className="text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">{entry.excerpt}</p>
          <JournalMeta entry={entry} className="text-sm" />
          {entry.draft && <p className="w-fit rounded-full border border-dashed border-border px-2.5 py-0.5 text-xs text-muted-foreground">Draft · visible in development only</p>}
        </header>

        {entry.cover && (
          <img
            src={entry.cover}
            alt={entry.coverAlt ?? ''}
            width={1600}
            height={900}
            decoding="async"
            className="mx-auto aspect-[16/9] w-full max-w-[960px] rounded-2xl border border-border object-cover shadow-sm"
          />
        )}

        <div className="mx-auto w-full max-w-[68ch]">
          <JournalProse markdown={entry.body} />
        </div>

        <footer className="mx-auto flex w-full max-w-[68ch] flex-col gap-4 border-t border-border pt-6">
          {entry.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {entry.tags.map((tag) => (
                <TagLink key={tag} tag={tag} />
              ))}
            </div>
          )}
          <ShareBar title={entry.title} />
        </footer>
      </article>

      {(newer || older) && (
        <nav aria-label="More articles" className="mx-auto grid w-full max-w-[68ch] gap-3 sm:grid-cols-2">
          <AdjacentLink entry={newer} direction="newer" />
          <AdjacentLink entry={older} direction="older" />
        </nav>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="flex flex-col gap-4 border-t border-border pt-8">
          <h2 id="related-heading" className="text-lg font-semibold tracking-tight text-foreground">Related articles</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ArticleCard key={item.slug} entry={item} headingLevel="h3" />
            ))}
          </div>
        </section>
      )}
    </ToolPage>
  )
}
