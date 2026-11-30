import { describe, expect, test } from 'bun:test'

import config from './next.config'

describe('image optimizer', () => {
    test('has no remote hosts: content images ship with the app', () => {
        expect(config.images?.remotePatterns ?? []).toEqual([])
    })

    test('bounds the on-disk cache', () => {
        expect(config.images?.maximumDiskCacheSize).toBeGreaterThan(0)
    })
})

async function directive(name: string): Promise<string> {
    const rules = (await config.headers?.()) ?? []
    const csp =
        rules
            .find(rule => rule.source === '/:path*')
            ?.headers.find(h => h.key === 'Content-Security-Policy')?.value ??
        ''
    return csp.split('; ').find(d => d.startsWith(`${name} `)) ?? ''
}

describe('response headers', () => {
    test('does not advertise the framework', () => {
        expect(config.poweredByHeader).toBe(false)
    })

    test('every route carries the security headers', async () => {
        const rules = (await config.headers?.()) ?? []
        const all = rules.find(rule => rule.source === '/:path*')
        const keys = all?.headers.map(h => h.key.toLowerCase()) ?? []
        expect(keys).toEqual(
            expect.arrayContaining([
                'content-security-policy',
                'permissions-policy',
                'referrer-policy',
                'strict-transport-security',
                'x-content-type-options',
            ])
        )
        const csp =
            all?.headers.find(h => h.key === 'Content-Security-Policy')
                ?.value ?? ''
        expect(csp).toContain("frame-ancestors 'none'")
        expect(csp).toContain("object-src 'none'")
        expect(csp).toContain("img-src 'self' data:")
    })

    test.each([
        ['form-action', "'none'"],
        ['frame-src', "'none'"],
        ['worker-src', "'none'"],
        ['base-uri', "'none'"],
        ['frame-ancestors', "'none'"],
        ['object-src', "'none'"],
        ['manifest-src', "'self'"],
    ])('%s is %s', async (name, value) => {
        expect(await directive(name)).toBe(`${name} ${value}`)
    })

    test('nothing can produce a blob URL, so img-src does not allow one', async () => {
        expect(await directive('img-src')).not.toContain('blob:')
    })

    test('lets the Cloudflare Web Analytics beacon load and report', async () => {
        expect(await directive('script-src')).toContain(
            'https://static.cloudflareinsights.com'
        )
        expect(await directive('connect-src')).toStartWith("connect-src 'self'")
    })

    test('connect-src admits only the GlitchTip ingest path', async () => {
        const hosts = (await directive('connect-src'))
            .split(' ')
            .filter(source => source.startsWith('https:'))
        expect(hosts).toEqual(['https://errors.webgooh.tech/api/'])
    })
})

describe('redirects', () => {
    const rules = async () => (await config.redirects?.()) ?? []
    const find = async (source: string) =>
        (await rules()).find(rule => rule.source === source)

    test('content image paths are served by the app, not redirected', async () => {
        expect(await find('/images/:path*')).toBeUndefined()
    })

    test.each([
        ['/bio', '/about'],
        ['/stack', '/about'],
        ['/portfolio', '/projects'],
        ['/portfolio/portfolio-site', '/projects'],
        ['/portfolio/portfolio-site-old', '/projects'],
        ['/portfolio/:slug', '/projects/:slug'],
    ])('%s is a permanent redirect to %s', async (source, destination) => {
        const rule = await find(source)
        expect(rule).toBeDefined()
        expect(rule?.destination).toBe(destination)

        expect(rule?.permanent).toBe(true)
    })

    test('every rule is permanent, so none of them bleeds ranking', async () => {
        for (const rule of await rules()) {
            expect(rule.permanent).toBe(true)
        }
    })
})
