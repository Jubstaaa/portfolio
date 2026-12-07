import { afterEach, expect, mock, spyOn, test } from 'bun:test'

import { getSocialHref } from '@/features/content/content'

import { PLAYING_NOW_URL } from './listen-brainz'
import { fetchNowPlaying } from './now-playing.hooks'

afterEach(() => {
    mock.restore()
})

function respondWith(body: unknown, status = 200) {
    return spyOn(globalThis, 'fetch').mockResolvedValue(
        Response.json(body, { status })
    )
}

const playing = {
    payload: {
        listens: [
            {
                track_metadata: {
                    artist_name: 'Boards of Canada',
                    track_name: 'Roygbiv',
                },
            },
        ],
    },
}

test('asks ListenBrainz directly and links the Spotify profile', async () => {
    const fetchSpy = respondWith(playing)
    expect(await fetchNowPlaying()).toEqual({
        artist: 'Boards of Canada',
        isPlaying: true,
        title: 'Roygbiv',
        url: getSocialHref('Spotify'),
    })
    expect(fetchSpy.mock.calls[0]?.[0]).toBe(PLAYING_NOW_URL)
})

test('is idle when nothing is playing', async () => {
    respondWith({ payload: { listens: [] } })
    expect(await fetchNowPlaying()).toEqual({ isPlaying: false })
})

test.each([
    ['an unexpected body', { code: 404, error: 'Cannot find user' }, 200],
    ['an error status', playing, 503],
])('logs and rejects on %s', async (_case, body, status) => {
    const logged = spyOn(console, 'error').mockImplementation(() => undefined)
    respondWith(body, status)
    expect(await fetchNowPlaying().catch(() => 'rejected')).toBe('rejected')
    expect(logged).toHaveBeenCalled()
})
