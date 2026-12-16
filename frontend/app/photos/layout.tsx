import type { Metadata } from 'next'
import './photos.css'

// The tab title and the link-preview (Discord etc.) title differ on purpose.
// The preview image is ./opengraph-image.png (Next's file convention).
const title = "Jamie's Flicks"
const ogTitle = "Jamie's Photography Collection"
const description =
  'Photographs by Jamie, including moments in nature, street, and events. Shot on Canon EOS R10, iPhone 17.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/photos' },
  openGraph: { title: ogTitle, description, url: '/photos', type: 'website' },
}

/**
 * /photos sits outside `[locale]` (English-only, like the blog), so it is
 * excluded from next-intl in proxy.ts. `.photos-root` scopes the page styles in
 * ./photos.css, including following the system's dark mode.
 */
export default function PhotosLayout({ children }: { children: React.ReactNode }) {
  return <div className="photos-root">{children}</div>
}
