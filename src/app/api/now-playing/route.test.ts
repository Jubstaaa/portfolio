import {
    afterEach,
    beforeEach,
    describe,
    expect,
    mock,
    spyOn,
    test,
} from 'bun:test'
import { delay, http, HttpResponse } from 'msw'

import { getSocialHref } from '@/features/content/content'
import { resetPlayingNowCache } from '@/features/now-playing/playing-now'
import { setupMockServer } from '@/test-utils/mock-server'

import { GET } from './route'

const PLAYING_NOW = 'https://api.listenbrainz.org/1/user/:user/playing-now'

const nowPlaying = {
    payload: {
        count: 1,
        listens: [
            {
                track_metadata: {
                    artist_name: 'Boards of Canada',
                    track_name: 'Roygbiv',
                },
            },
        ],
        playing_now: true,
    },
}

const server = setupMockServer()

function listenBrainz(resolver: Parameters<typeof http.get>[1]) {
    server.use(http.get(PLAYING_NOW, resolver))
}

describe('GET /api/now-playing', () => {
    beforeEach(() => {
        resetPlayingNowCache()
        process.env.LISTENBRAINZ_USERNAME = 'user'
        spyOn(console, 'error').mockImplementation(() => undefined)
        spyOn(console, 'warn').mockImplementation(() => undefined)
    })

    afterEach(() => {
        mock.restore()
        delete process.env.LISTENBRAINZ_USERNAME
    })

    test('is idle without a username and never calls ListenBrainz', async () => {
        delete process.env.LISTENBRAINZ_USERNAME
        const requests = mock()
        server.events.on('request:start', requests)
        expect(await (await GET()).json()).toEqual({ isPlaying: false })
        await GET()
        expect(requests).not.toHaveBeenCalled()
        server.events.removeAllListeners()
    })

    test('returns the playing track with the Spotify profile from socials', async () => {
        listenBrainz(() => HttpResponse.json(nowPlaying))
        expect(await (await GET()).json()).toMatchObject({
            artist: 'Boards of Canada',
            isPlaying: true,
            title: 'Roygbiv',
            url: getSocialHref('Spotify'),
        })
    })

    test('is idle on an upstream error status', async () => {
        listenBrainz(() => new HttpResponse(null, { status: 503 }))
        const res = await GET()
        expect(res.status).toBe(200)
        expect(await res.json()).toEqual({ isPlaying: false })
    })

    test('does not cache a degraded answer', async () => {
        listenBrainz(() => HttpResponse.error())
        expect((await GET()).headers.get('cache-control')).toBe('no-store')

        resetPlayingNowCache()
        delete process.env.LISTENBRAINZ_USERNAME
        expect((await GET()).headers.get('cache-control')).toBe('no-store')
    })

    test('caches a real answer for the polling window', async () => {
        listenBrainz(() => HttpResponse.json(nowPlaying))
        expect((await GET()).headers.get('cache-control')).toContain('s-maxage')
    })

    test('is idle when the network fails', async () => {
        listenBrainz(() => HttpResponse.error())
        const res = await GET()
        expect(res.status).toBe(200)
        expect(await res.json()).toEqual({ isPlaying: false })
    })

    test('is idle on a body that is not JSON', async () => {
        listenBrainz(() => HttpResponse.text('<html>'))
        expect(await (await GET()).json()).toEqual({ isPlaying: false })
    })

    test('logs and degrades when ListenBrainz changes its payload', async () => {
        listenBrainz(() =>
            HttpResponse.json({ code: 404, error: 'Cannot find user: user' })
        )
        expect(await (await GET()).json()).toEqual({ isPlaying: false })
        expect(console.error).toHaveBeenCalled()
    })

    test(
        'gives up on a hanging upstream instead of holding the request',
        async () => {
            listenBrainz(async () => {
                await delay('infinite')
                return HttpResponse.json(nowPlaying)
            })
            expect(await (await GET()).json()).toEqual({ isPlaying: false })
        },
        { timeout: 10_000 }
    )

    test('dedupes polls inside the window to one upstream call', async () => {
        const requests = mock()
        server.events.on('request:start', requests)
        listenBrainz(() => HttpResponse.json(nowPlaying))

        const first = await (await GET()).json()
        const second = await (await GET()).json()

        expect(requests).toHaveBeenCalledTimes(1)
        expect(second).toEqual(first)
        server.events.removeAllListeners()
    })

    test('keeps the upstream call out of the Next fetch cache', async () => {
        listenBrainz(() => HttpResponse.json(nowPlaying))
        const fetchSpy = spyOn(globalThis, 'fetch')
        await GET()
        const init = fetchSpy.mock.calls[0]?.[1]
        expect(init?.cache).toBe('no-store')
        expect(init?.next).toBeUndefined()
    })

    test('is idle rather than OOM when the upstream body is unbounded', async () => {
        listenBrainz(() => HttpResponse.text('x'.repeat(128 * 1024)))
        expect(await (await GET()).json()).toEqual({ isPlaying: false })
        expect(console.error).toHaveBeenCalled()
    })

    test('refuses a body whose declared length is over the cap', async () => {
        listenBrainz(
            () =>
                new HttpResponse(JSON.stringify(nowPlaying), {
                    headers: { 'content-length': String(1024 * 1024) },
                })
        )
        expect(await (await GET()).json()).toEqual({ isPlaying: false })
        expect(console.error).toHaveBeenCalled()
    })

    test('remembers a failure so a down upstream is not hit on every poll', async () => {
        const requests = mock()
        server.events.on('request:start', requests)
        listenBrainz(() => new HttpResponse(null, { status: 503 }))

        expect(await (await GET()).json()).toEqual({ isPlaying: false })
        expect(await (await GET()).json()).toEqual({ isPlaying: false })

        expect(requests).toHaveBeenCalledTimes(1)
        server.events.removeAllListeners()
    })

    test('shares one upstream call between concurrent requests', async () => {
        const requests = mock()
        server.events.on('request:start', requests)
        listenBrainz(async () => {
            await delay(20)
            return HttpResponse.json(nowPlaying)
        })

        const answers = await Promise.all([GET(), GET(), GET()])

        expect(answers.every(res => res.status === 200)).toBe(true)
        expect(requests).toHaveBeenCalledTimes(1)
        server.events.removeAllListeners()
    })
})
