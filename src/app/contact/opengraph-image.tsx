import { site } from '@/features/content/content'
import { renderOgImage } from '@/features/content/og/og'

export default function ContactOgImage() {
    return renderOgImage({
        cta: 'Get in touch',
        eyebrow: 'Email and socials',
        segment: 'contact',
        title: 'Contact',
    })
}

export const size = { height: 630, width: 1200 }
export const contentType = 'image/jpeg'
export const alt = `Contact ${site.name}`

export const dynamic = 'force-static'
