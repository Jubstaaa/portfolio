import type { MetadataRoute } from 'next'

import { site } from '@/features/content/content'
import { absoluteUrl } from '@/features/content/site'

export default function robots(): MetadataRoute.Robots {
    return {
        host: site.url,
        rules: [{ allow: '/', userAgent: '*' }],
        sitemap: absoluteUrl('/sitemap.xml'),
    }
}

export const dynamic = 'force-static'
