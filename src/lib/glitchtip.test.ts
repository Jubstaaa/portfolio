import type { ErrorEvent } from '@sentry/nextjs'

import { beforeEach, expect, mock, test } from 'bun:test'

const init = mock()
const captureException = mock()

void mock.module('@sentry/nextjs', () => ({ captureException, init }))

const { initGlitchtip, reportRenderError, scrubEvent } =
    await import('./glitchtip')

beforeEach(() => {
    init.mockClear()
    captureException.mockClear()
})

test.each([undefined, ''])('does not initialise for DSN %p', dsn => {
    initGlitchtip(dsn)
    expect(init).not.toHaveBeenCalled()
})

test('initialises errors only, without PII, sessions or tracing', () => {
    initGlitchtip('https://key@errors.example/1')
    const options = init.mock.calls[0]?.[0]
    expect(options).toMatchObject({
        dataCollection: {
            cookies: false,
            httpBodies: [],
            httpHeaders: false,
            urlQueryParams: false,
            userInfo: false,
        },
        dsn: 'https://key@errors.example/1',
        sendClientReports: false,
    })
    expect(options).not.toHaveProperty('tracesSampleRate')
    expect(options).not.toHaveProperty('replaysSessionSampleRate')
    const kept = options.integrations([
        { name: 'BrowserSession' },
        { name: 'Http.Server' },
        { name: 'ProcessSession' },
        { name: 'GlobalHandlers' },
    ])
    expect(kept).toEqual([{ name: 'GlobalHandlers' }])
})

test('scrubs query strings, cookies, headers, body, user and breadcrumbs', () => {
    const event = {
        breadcrumbs: [{ message: '/x?token=1' }],
        request: {
            cookies: { session: 'secret' },
            data: { email: 'a@b.c' },
            headers: { authorization: 'Bearer x' },
            query_string: 'token=1',
            url: 'https://ilkerbalcilar.com/blog?utm=x#top',
        },
        server_name: 'droplet',
        user: { ip_address: '1.2.3.4' },
    } as unknown as ErrorEvent
    const scrubbed: unknown = scrubEvent(event)
    expect(scrubbed).toEqual({
        request: { url: 'https://ilkerbalcilar.com/blog' },
    })
})

test('keeps an event without a request', () => {
    const event = { message: 'boom' } as unknown as ErrorEvent
    const scrubbed: unknown = scrubEvent(event)
    expect(scrubbed).toEqual({ message: 'boom' })
})

test('reports a client render error', () => {
    const error = new Error('boom')
    reportRenderError(error)
    expect(captureException).toHaveBeenCalledWith(error)
})

test('does not report again an error the server already reported', () => {
    reportRenderError(Object.assign(new Error('boom'), { digest: '42' }))
    expect(captureException).not.toHaveBeenCalled()
})
