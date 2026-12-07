import { expect, test } from 'bun:test'
import { z } from 'zod'

const { SMOKE_BASE_URL: base } = z
    .object({ SMOKE_BASE_URL: z.url() })
    .parse(process.env)

function get(path: string): Promise<Response> {
    return fetch(new URL(path, base), {
        redirect: 'manual',
        signal: AbortSignal.timeout(10_000),
    })
}

test('the edge sends the security headers', async () => {
    const { headers } = await get('/')
    for (const header of [
        'permissions-policy',
        'referrer-policy',
        'strict-transport-security',
        'x-content-type-options',
    ]) {
        expect(headers.has(header)).toBe(true)
    }
    expect(headers.has('x-powered-by')).toBe(false)
})

test('the CSP reaches only GlitchTip and ListenBrainz', async () => {
    const csp = (await get('/')).headers.get('content-security-policy') ?? ''
    expect(csp).toContain(
        "connect-src 'self' https://errors.webgooh.tech/api/ https://api.listenbrainz.org"
    )
    expect(csp).toContain("'wasm-unsafe-eval'")
    expect(csp).toContain("frame-ancestors 'none'")
    expect(csp).toContain("form-action 'none'")
    expect(csp).toContain('upgrade-insecure-requests')
})

test.each([
    ['/bio', '/about'],
    ['/stack', '/about'],
    ['/portfolio', '/projects'],
    ['/portfolio/portfolio-site', '/projects'],
    ['/portfolio/statbox', '/projects/statbox'],
])('%s redirects permanently to %s', async (from, to) => {
    const res = await get(from)
    expect(res.status).toBe(308)
    expect(new URL(res.headers.get('location') ?? '', base).pathname).toBe(to)
})

test('OG images are served as JPEG', async () => {
    const res = await get('/opengraph-image')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('image/jpeg')
})
