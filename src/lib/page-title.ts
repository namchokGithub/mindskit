export const APP_TITLE = 'MindsKit'

const STATIC_PAGE_NAMES: Record<string, string> = {
  '/journal': 'Journal',
  '/privacy': 'Privacy',
  '/license': 'License',
}

export function withAppTitle(name: string): string {
  return `${name} · ${APP_TITLE}`
}

/**
 * Browser tab title for a route. Returns null for Journal articles, which set their own title
 * from the article (the article index is lazy-loaded and must not be pulled into the shell).
 */
export function pageTitle(pathname: string, tools: readonly { path: string; name: string }[]): string | null {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  if (path === '/') return APP_TITLE
  if (path.startsWith('/journal/')) return null
  const name = STATIC_PAGE_NAMES[path] ?? tools.find((tool) => tool.path === path)?.name ?? 'Page not found'
  return withAppTitle(name)
}
