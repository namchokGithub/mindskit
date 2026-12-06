import ReactMarkdown, { type Components } from 'react-markdown'
import { Link } from 'react-router-dom'
import remarkGfm from 'remark-gfm'

const isInternal = (href: string) => href.startsWith('/') && !href.startsWith('//')

/*
 * Article body. Raw HTML in Markdown is not rendered (react-markdown's default), so articles cannot inject markup.
 * Internal links use the router; external links open in a new tab. Images must be same-origin (CSP img-src).
 */
const components: Components = {
  a: ({ href = '', children }) =>
    isInternal(href) ? (
      <Link to={href}>{children}</Link>
    ) : (
      <a href={href} target={href.startsWith('#') ? undefined : '_blank'} rel="noreferrer">
        {children}
      </a>
    ),
  img: ({ src, alt }) => <img src={typeof src === 'string' ? src : undefined} alt={alt ?? ''} loading="lazy" decoding="async" />,
  table: ({ children }) => (
    <div className="journal-table">
      <table>{children}</table>
    </div>
  ),
}

export function JournalProse({ markdown }: { markdown: string }) {
  return (
    <div className="journal-prose">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {markdown}
      </ReactMarkdown>
    </div>
  )
}
