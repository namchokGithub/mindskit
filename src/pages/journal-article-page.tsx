import { ArrowLeft, ArrowRight, FileQuestion } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'

import { ArticleTocAside, ArticleTocCollapsible, MIN_TOC_HEADINGS } from '@/components/journal/article-toc'
import { JournalProse } from '@/components/journal/journal-prose'
import { ArticleCard, JOURNAL_PATH, JournalEyebrow, JournalMeta, TagLink, journalArticlePath, journalFilterPath } from '@/components/journal/journal-ui'
import { ReadingProgress } from '@/components/journal/reading-progress'
import { hashTarget } from '@/components/journal/section-link'
import { ShareBar } from '@/components/journal/share-bar'
import { useJournalProse } from '@/components/journal/use-journal-prose'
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
  const prose = useJournalProse(entry?.body ?? '')
  const articleRef = useRef<HTMLElement>(null)

  useEffect(() => {
    // Open at the section named in the URL hash (a shared section link), otherwise at the top.
    const section = hashTarget()
    if (section) section.scrollIntoView()
    else window.scrollTo({ top: 0 })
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
  const showToc = prose.outline.length >= MIN_TOC_HEADINGS

  return (
    <>
      {/* Outside ToolPage: its fade-in animation would make the fixed bar position against the page instead of the viewport. */}
      <ReadingProgress target={articleRef} />
      <ToolPage className="mx-auto w-full max-w-[1120px] gap-8 lg:h-auto">
        <article ref={articleRef} className="flex flex-col gap-8">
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

          {showToc && <ArticleTocCollapsible outline={prose.outline} className="mx-auto w-full max-w-[68ch] lg:hidden" />}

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

          {/* Three columns on large screens keep the prose centered and put the table of contents in the right gutter. */}
          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,68ch)_minmax(0,1fr)] lg:gap-10">
            <div className="mx-auto w-full max-w-[68ch] lg:col-start-2">
              <JournalProse>{prose.content}</JournalProse>
            </div>
            {showToc && (
              <aside className="hidden lg:col-start-3 lg:block">
                <ArticleTocAside outline={prose.outline} />
              </aside>
            )}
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
    </>
  )
}
