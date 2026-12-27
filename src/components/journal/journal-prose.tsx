import type { ComponentPropsWithoutRef, MouseEvent, ReactNode } from 'react'
import type { ExtraProps } from 'react-markdown'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { goToSection } from '@/components/journal/section-link'
import { CopyButton } from '@/components/tool/copy-button'
import { nodeText } from '@/features/journal/markdown'

import './journal-fonts.css'

/*
 * Element renderers for the article body, mapped in `use-journal-prose.ts`. Raw HTML in Markdown is not rendered
 * (react-markdown's default), so articles cannot inject markup. Images must be same-origin (CSP img-src).
 */

type ProseProps<Tag extends 'a' | 'h2' | 'h3' | 'img' | 'pre' | 'table'> = ComponentPropsWithoutRef<Tag> & ExtraProps

const isInternal = (href: string) => href.startsWith('/') && !href.startsWith('//')

/** Internal links use the router; external links open in a new tab. */
export function ProseLink({ href = '', children }: ProseProps<'a'>) {
  return isInternal(href) ? (
    <Link to={href}>{children}</Link>
  ) : (
    <a href={href} target={href.startsWith('#') ? undefined : '_blank'} rel="noreferrer">
      {children}
    </a>
  )
}

/** h2/h3 with the slug id from `remarkHeadingIds` and a "#" link that jumps to the section and copies its URL. */
function SectionHeading({ level: Tag, id, node, children }: { level: 'h2' | 'h3'; id?: string; children?: ReactNode } & ExtraProps) {
  if (!id) return <Tag>{children}</Tag>

  const copySectionLink = async (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    goToSection(id)
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast.success('Section link copied')
    } catch {
      toast.error('Could not copy the link.')
    }
  }

  return (
    <Tag id={id} tabIndex={-1}>
      {children}
      <a href={`#${id}`} className="journal-anchor" aria-label={`Link to section: ${nodeText(node)}`} onClick={(event) => void copySectionLink(event)}>
        #
      </a>
    </Tag>
  )
}

export function ProseH2({ id, node, children }: ProseProps<'h2'>) {
  return (
    <SectionHeading level="h2" id={id} node={node}>
      {children}
    </SectionHeading>
  )
}

export function ProseH3({ id, node, children }: ProseProps<'h3'>) {
  return (
    <SectionHeading level="h3" id={id} node={node}>
      {children}
    </SectionHeading>
  )
}

export function ProseImage({ src, alt }: ProseProps<'img'>) {
  return <img src={typeof src === 'string' ? src : undefined} alt={alt ?? ''} loading="lazy" decoding="async" />
}

/** Fenced code block with a Copy button: shown on hover or keyboard focus, and always on touch screens. */
export function ProseCodeBlock({ node, children }: ProseProps<'pre'>) {
  return (
    <div className="journal-code group/code">
      <pre>{children}</pre>
      <div className="absolute top-2 right-2 opacity-0 transition-opacity duration-150 group-focus-within/code:opacity-100 group-hover/code:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100">
        <CopyButton value={nodeText(node).replace(/\n$/, '')} />
      </div>
    </div>
  )
}

export function ProseTable({ children }: ProseProps<'table'>) {
  return (
    <div className="journal-table">
      <table>{children}</table>
    </div>
  )
}

export function JournalProse({ children }: { children: ReactNode }) {
  return <div className="journal-prose">{children}</div>
}
