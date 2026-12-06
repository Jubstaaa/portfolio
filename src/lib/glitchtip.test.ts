import { glitchtipOptions } from '@jubstaa/glitchtip'
import { beforeEach, expect, mock, test } from 'bun:test'

const init = mock()
const captureException = mock()

void mock.module('@sentry/nextjs', () => ({ captureException, init }))

const { initGlitchtip, reportRenderError } = await import('./glitchtip')

beforeEach(() => {
    init.mockClear()
    captureException.mockClear()
})

test.each([undefined, ''])('does not initialise for DSN %p', dsn => {
    initGlitchtip(dsn)
    expect(init).not.toHaveBeenCalled()
})

test('initialises with the shared privacy options and no tracing', () => {
    initGlitchtip('https://key@errors.example/1')
    const options = init.mock.calls[0]?.[0]
    expect(options).toMatchObject({
        ...glitchtipOptions,
        dsn: 'https://key@errors.example/1',
    })
    expect(options).not.toHaveProperty('tracesSampleRate')
    expect(options).not.toHaveProperty('replaysSessionSampleRate')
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
