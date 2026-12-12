import { site } from '@/features/content/content'
import { renderOgImage } from '@/features/content/og/og'

export default function ProjectsOgImage() {
    return renderOgImage({
        cta: 'Browse the projects',
        eyebrow: 'Shipped products, tools, and side projects',
        segment: 'projects',
        title: 'Projects',
    })
}

export const size = { height: 630, width: 1200 }
export const contentType = 'image/jpeg'
export const alt = `Projects by ${site.name}`

export const dynamic = 'force-static'
