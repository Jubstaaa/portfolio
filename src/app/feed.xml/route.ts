import { buildRss } from '@/features/content/rss'

export const dynamic = 'force-static'

export function GET() {
    return new Response(buildRss())
}
