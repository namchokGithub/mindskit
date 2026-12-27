/**
 * Scrolls to an article section and records it in the URL hash with `replaceState`,
 * so section jumps neither add history entries nor go through the router.
 */
export function goToSection(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  window.history.replaceState(window.history.state, '', `#${id}`)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  target.focus({ preventScroll: true })
}

/** The element named by the current URL hash, if it exists on the page. */
export function hashTarget(): HTMLElement | null {
  const hash = window.location.hash.slice(1)
  if (!hash) return null
  try {
    return document.getElementById(decodeURIComponent(hash))
  } catch {
    return document.getElementById(hash)
  }
}
