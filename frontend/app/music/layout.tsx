import type { Metadata } from 'next'
import { instrumentSerif } from '@/app/fonts'
import { PAGE_TITLE } from './data'
import './music.css'

// Tab title and link-preview (Discord etc.) title share the page's name.
const title = `Jamie's ${PAGE_TITLE}`
const description =
  "Explore original compositions by Jamie! It includes chamber, solo piano, and orchestral pieces. Jamie's roots in Korean music shape his compositions, along with his love of neo-romantic orchestral film scores, minimalist influences, and the warmth of Ghibli."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/music' },
  openGraph: { title, description, url: '/music', type: 'website' },
}

/**
 * The music page. /music is English-only and sits outside `[locale]` (excluded in
 * proxy.ts). All styles are scoped under `.cw-root` in ./music.css.
 */
export default function MusicLayout({ children }: { children: React.ReactNode }) {
  return <div className={instrumentSerif.variable}>{children}</div>
}
