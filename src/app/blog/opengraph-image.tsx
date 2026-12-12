import { site } from '@/features/content/content'
import { renderOgImage } from '@/features/content/og/og'

export default function BlogOgImage() {
    return renderOgImage({
        cta: 'Read the blog',
        eyebrow: 'Notes on software engineering, performance, and tooling',
        segment: 'blog',
        title: 'Blog',
    })
}

export const size = { height: 630, width: 1200 }
export const contentType = 'image/jpeg'
export const alt = `The blog of ${site.name}`

export const dynamic = 'force-static'
