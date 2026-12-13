import { site } from '@/features/content/content'
import { renderOgImage } from '@/features/content/og/og'

export default function AboutOgImage() {
    return renderOgImage({
        cta: 'Read the story',
        eyebrow: `${site.role} · ${site.location}`,
        segment: 'about',
        title: 'About',
    })
}

export const size = { height: 630, width: 1200 }
export const contentType = 'image/jpeg'
export const alt = `About ${site.name}`

export const dynamic = 'force-static'
