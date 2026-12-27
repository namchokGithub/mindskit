import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { journalCategoryName } from '@/features/journal/categories'
import { formatJournalDate, type JournalEntry } from '@/features/journal/entries'
import { cn } from '@/lib/utils'

export const JOURNAL_PATH = '/journal'

export function journalArticlePath(slug: string) {
  return `${JOURNAL_PATH}/${slug}`
}

/** Feed URL filtered by category or tag (query parameters, so filters are shareable). */
export function journalFilterPath(filter: { category?: string; tag?: string }) {
  const params = new URLSearchParams()
  if (filter.category) params.set('category', filter.category)
  if (filter.tag) params.set('tag', filter.tag)
  const query = params.toString()
  return query ? `${JOURNAL_PATH}?${query}` : JOURNAL_PATH
}

/** Small-caps category label, optionally prefixed with "Featured". */
export function JournalEyebrow({ entry, featured = false, className }: { entry: JournalEntry; featured?: boolean; className?: string }) {
  return (
    <p className={cn('text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase', className)}>
      {featured && <span className="text-primary">Featured · </span>}
      {journalCategoryName(entry.category)}
    </p>
  )
}

/** "December 7, 2026 · 5 min read". */
export function JournalMeta({ entry, className }: { entry: JournalEntry; className?: string }) {
  return (
    <p className={cn('text-xs text-muted-foreground', className)}>
      <time dateTime={entry.date}>{formatJournalDate(entry.date)}</time>
      <span aria-hidden="true"> · </span>
      {entry.readingMinutes} min read
    </p>
  )
}

function Cover({ entry, eager = false, className }: { entry: JournalEntry; eager?: boolean; className?: string }) {
  if (!entry.cover) {
    return <div aria-hidden="true" className={cn('bg-[linear-gradient(135deg,color-mix(in_oklch,var(--primary)_22%,var(--muted)),color-mix(in_oklch,var(--brand-secondary)_18%,var(--muted)))]', className)} />
  }
  return (
    <img
      src={entry.cover}
      alt={entry.coverAlt ?? ''}
      width={1600}
      height={900}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={cn('object-cover', className)}
    />
  )
}

const cardLinkClass =
  'group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-ring/50 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:translate-y-0'

/** Large featured article: cover beside the text on wide screens. */
export function FeaturedArticle({ entry }: { entry: JournalEntry }) {
  return (
    <Link to={journalArticlePath(entry.slug)} className={cn(cardLinkClass, 'md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]')}>
      <Cover entry={entry} eager className="aspect-[16/9] w-full md:h-full md:min-h-72" />
      <div className="flex flex-col gap-3 p-5 sm:p-7 md:justify-center">
        <JournalEyebrow entry={entry} featured />
        <h2 className="text-2xl font-semibold tracking-tight text-balance text-foreground sm:text-3xl">{entry.title}</h2>
        <p className="text-sm leading-relaxed text-pretty text-muted-foreground sm:text-base">{entry.excerpt}</p>
        <JournalMeta entry={entry} />
        <span className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-primary">
          Read article
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}

/** Article card for the feed grid and related articles. */
export function ArticleCard({ entry, headingLevel = 'h2' }: { entry: JournalEntry; headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel
  return (
    <Link to={journalArticlePath(entry.slug)} className={cardLinkClass}>
      <Cover entry={entry} className="aspect-[16/9] w-full border-b border-border" />
      <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
        <JournalEyebrow entry={entry} />
        <Heading className="text-base font-semibold tracking-tight text-balance text-foreground">{entry.title}</Heading>
        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{entry.excerpt}</p>
        <JournalMeta entry={entry} className="mt-auto pt-2" />
      </div>
    </Link>
  )
}

/** Compact card with a thumbnail beside the text on wider screens (Home's latest article). */
export function CompactArticleCard({ entry }: { entry: JournalEntry }) {
  return (
    <Link to={journalArticlePath(entry.slug)} className={cn(cardLinkClass, 'sm:flex-row')}>
      <Cover entry={entry} className="aspect-[16/9] w-full border-b border-border sm:w-56 sm:shrink-0 sm:border-r sm:border-b-0 md:w-64" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-4 sm:justify-center sm:p-5">
        <JournalEyebrow entry={entry} />
        <h3 className="text-base font-semibold tracking-tight text-balance text-foreground">{entry.title}</h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{entry.excerpt}</p>
        <JournalMeta entry={entry} className="pt-1" />
      </div>
    </Link>
  )
}

/** Tag chip that links to the feed filtered by the tag. */
export function TagLink({ tag }: { tag: string }) {
  return (
    <Link
      to={journalFilterPath({ tag })}
      className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-xs text-muted-foreground transition-colors hover:border-ring/50 hover:text-foreground"
    >
      #{tag}
    </Link>
  )
}
