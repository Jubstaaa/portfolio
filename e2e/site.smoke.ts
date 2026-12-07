import { describe, expect, setDefaultTimeout, test } from 'bun:test'
import { z } from 'zod'

const { SMOKE_BASE_URL: base } = z
    .object({ SMOKE_BASE_URL: z.url() })
    .parse(process.env)

setDefaultTimeout(30_000)

function get(path: string): Promise<Response> {
    return fetch(base + path, { signal: AbortSignal.timeout(10_000) })
}

async function html(path: string): Promise<string> {
    const res = await get(path)
    expect(res.status).toBe(200)
    return res.text()
}

describe('home', () => {
    test('server-renders the terminal output visible', async () => {
        const page = await html('/')
        expect(page).toContain('<h1')
        const tag = /<div[^>]*data-terminal-static[^>]*>/.exec(page)?.[0]
        expect(tag).toBeDefined()
        const classes = /class="([^"]*)"/.exec(tag ?? '')?.[1]?.split(/\s+/)
        expect(classes).not.toContain('hidden')
    })
})

test.each(['/', '/about', '/blog'])(
    '%s starts with a skip link to the main content',
    async path => {
        const page = await html(path)
        expect(/<a\b[^>]*>/.exec(page)?.[0]).toContain('href="#main"')
        expect(page).toContain('id="main"')
    }
)

test.each(['/blog/__smoke__', '/projects/__smoke__'])(
    'unknown slug %s is a 404',
    async path => {
        expect((await get(path)).status).toBe(404)
    }
)

test('detail pages preload at most one image (the LCP candidate)', async () => {
    const listing = await html('/projects')
    const paths = [...new Set(listing.match(/\/projects\/[a-z0-9-]+(?=")/g))]
    expect(paths.length).toBeGreaterThan(0)
    for (const path of paths) {
        const preloads = (await html(path)).match(/<link[^>]*as="image"[^>]*>/g)
        expect(preloads?.length ?? 0).toBeLessThanOrEqual(1)
    }
})

test('feed.xml is RSS', async () => {
    expect(await html('/feed.xml')).toContain('<rss')
})

const COVER = '/images/projects/bishy/cover.webp'

test('content images ship with the site', async () => {
    const res = await get(COVER)
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('image/webp')
})

test('the search index ships with the site', async () => {
    const res = await get('/pagefind/pagefind.js')
    expect(res.status).toBe(200)
})
