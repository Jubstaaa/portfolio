import { describe, expect, test } from 'bun:test'

import { parsePlayingNow } from './listen-brainz'

const listen = {
    track_metadata: {
        artist_name: 'Boards of Canada',
        track_name: 'Roygbiv',
    },
}

function playingNow(listens: unknown[]) {
    return { payload: { count: listens.length, listens, playing_now: true } }
}

describe('parsePlayingNow', () => {
    test('returns the track that is playing', () => {
        expect(parsePlayingNow(playingNow([listen]))).toEqual({
            artist: 'Boards of Canada',
            isPlaying: true,
            title: 'Roygbiv',
        })
    })

    test.each([
        ['nothing playing', playingNow([])],
        [
            'a listen without an artist',
            playingNow([{ track_metadata: { track_name: 'Roygbiv' } }]),
        ],
    ])('is idle for %s', (_label, json) => {
        expect(parsePlayingNow(json)).toEqual({ isPlaying: false })
    })

    test.each([
        ['null', null],
        ['an HTML error page', '<html>'],
        ['an error body', { code: 404, error: 'Cannot find user: x' }],
    ])('throws for %s', (_label, json) => {
        expect(() => parsePlayingNow(json)).toThrow()
    })
})
