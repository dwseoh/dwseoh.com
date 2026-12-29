import { readFile } from 'node:fs/promises'
import { join, sep } from 'node:path'
import { ImageResponse } from 'next/og'
import sharp from 'sharp'
import { getPost, getPostSlugs } from '@/lib/blog'
import { hashtagLine, shortTitle, titleFontSize } from './og'

/**
 * Per-post link preview, after the hand-made /blog card
 * (app/blog/opengraph-image.png): the post's thumbnail full-bleed under a
 * semi-transparent tint, the title in the blog's Inter (bold) top-left, a
 * #tag line under it, dwseoh.com/blog bottom-right, all in white.
 * A post without a usable thumbnail gets the /blog card itself.
 *
 * The images are rendered at build time, one per post. `alt` can only be a
 * constant here: a per-post alt needs generateImageMetadata, and with that
 * Next can no longer prerender this route.
 */

export const alt = "A post from Jamie's Writings — dwseoh.com/blog"
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const dynamicParams = false

export async function generateStaticParams() {
  return (await getPostSlugs()).map((slug) => ({ slug }))
}

/** Tint over the whole photo so white text reads even on a white sketch.
 *  Alternative tried: deep rose, 'rgba(74, 28, 50, 0.58)'. */
const TINT = 'rgba(16, 22, 38, 0.56)'

// Thumbnails are only read at build time, so don't ship all of public/ (audio,
// video) with the server bundle.
const PUBLIC_DIR = join(/* turbopackIgnore: true */ process.cwd(), 'public')
const BLOG_CARD = join(process.cwd(), 'app/blog/opengraph-image.png')

// Inter (SIL OFL 1.1, rsms.me/inter), the blog's font: static Bold and Medium
// instances at the display optical size (opsz 32), subset to Latin.
const interBold = await readFile(join(process.cwd(), 'app/blog/[slug]/Inter-Bold-latin.ttf'))
const interMedium = await readFile(join(process.cwd(), 'app/blog/[slug]/Inter-Medium-latin.ttf'))

/** The thumbnail (a site-relative path into public/) cover-cropped to the
 *  card as a JPEG data URI. sharp also turns webp/avif, which the renderer
 *  can't read, into JPEG. */
async function loadCover(cover: string | undefined): Promise<string | null> {
  if (!cover?.startsWith('/')) return null
  const file = join(PUBLIC_DIR, cover)
  if (!file.startsWith(PUBLIC_DIR + sep)) return null
  try {
    const jpeg = await sharp(file).resize(size.width, size.height, { fit: 'cover' }).jpeg({ quality: 90 }).toBuffer()
    return `data:image/jpeg;base64,${jpeg.toString('base64')}`
  } catch {
    return null
  }
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug)
  const cover = await loadCover(post?.cover)

  if (!post || !cover) {
    const card = `data:image/png;base64,${(await readFile(BLOG_CARD)).toString('base64')}`
    // eslint-disable-next-line jsx-a11y/alt-text
    return new ImageResponse(<img src={card} width={size.width} height={size.height} />, size)
  }

  const tags = hashtagLine(post.tags)
  const title = shortTitle(post.title)
  const titleSize = titleFontSize(title)
  const shadow = '0 2px 14px rgba(0, 0, 0, 0.3)'
  const fill = { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex' } as const

  return new ImageResponse(
    (
      <div style={{ ...fill, position: 'relative', color: 'white', fontFamily: 'Inter' }}>
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <img src={cover} width={size.width} height={size.height} style={{ position: 'absolute', top: 0, left: 0 }} />
        <div style={{ ...fill, backgroundColor: TINT }} />
        <div style={{ ...fill, backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0.32) 0%, rgba(0,0,0,0) 60%)' }} />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            position: 'absolute',
            top: 72,
            left: 84,
            right: 84,
            textShadow: shadow,
          }}
        >
          <div
            style={{
              display: 'block',
              fontSize: titleSize,
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: -0.03 * titleSize,
              lineClamp: 3,
            }}
          >
            {title}
          </div>
          {tags && <div style={{ fontSize: 32, fontWeight: 500, marginTop: 20, opacity: 0.9 }}>{tags}</div>}
        </div>
        <div
          style={{
            display: 'flex',
            position: 'absolute',
            right: 44,
            bottom: 38,
            fontSize: 30,
            fontWeight: 500,
            textShadow: shadow,
          }}
        >
          dwseoh.com/blog
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Inter', data: interBold, weight: 700, style: 'normal' },
        { name: 'Inter', data: interMedium, weight: 500, style: 'normal' },
      ],
    },
  )
}
