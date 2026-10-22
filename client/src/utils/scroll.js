// Sanft an den Seitenanfang – ausser die Person hat reduzierte Bewegung eingestellt
export function scrollToPageTop() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
}
