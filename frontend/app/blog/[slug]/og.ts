/**
 * Pure layout helpers for the post link-preview image (./opengraph-image.tsx).
 * Kept separate so they can be unit-tested without rendering.
 */

/** Title size in px (Inter Bold): short titles go big, longer ones step
 *  down so they still fit in 2–3 lines. */
export function titleFontSize(title: string): number {
  const n = title.trim().length
  if (n <= 16) return 136
  if (n <= 28) return 116
  if (n <= 44) return 100
  return 84
}

/** "#tag" line under the title, like the /blog card's "#eng #swe #mindset". */
export function hashtagLine(tags: string[], max = 3): string {
  return tags
    .map((t) => t.trim().replace(/^#/, '').replace(/\s+/g, ''))
    .filter(Boolean)
    .slice(0, max)
    .map((t) => `#${t}`)
    .join(' ')
}

/** Shortens a long title at a word boundary, so the card's 3-line clamp
 *  doesn't have to cut a word in half. */
export function shortTitle(title: string, max = 68): string {
  const t = title.trim()
  if (t.length <= max) return t
  const head = t.slice(0, max + 1) // one extra char shows if a word ends at max
  const cut = /\s/.test(head) ? head.replace(/\s+\S*$/, '') : t.slice(0, max)
  return `${cut.replace(/[\s,.;:—–-]+$/, '')}…`
}
