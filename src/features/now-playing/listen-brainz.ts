import * as z from 'zod/mini'

import type { NowPlayingPayload } from './now-playing.types'

const LISTENBRAINZ_USER = 'jubstaa'

export const PLAYING_NOW_URL = `https://api.listenbrainz.org/1/user/${LISTENBRAINZ_USER}/playing-now`

export type NowPlayingTrack = Omit<
    Extract<NowPlayingPayload, { isPlaying: true }>,
    'url'
>

const listenSchema = z.object({
    track_metadata: z.object({
        artist_name: z.string(),
        track_name: z.string(),
    }),
})

const playingNowSchema = z.object({
    payload: z.object({ listens: z.array(z.unknown()) }),
})

const IDLE = { isPlaying: false } as const

export function parsePlayingNow(json: unknown): NowPlayingTrack | typeof IDLE {
    const playingNow = playingNowSchema.safeParse(json)

    if (!playingNow.success) {
        throw new Error(
            `unexpected ListenBrainz payload: ${playingNow.error.message}`
        )
    }
    const listen = listenSchema.safeParse(playingNow.data.payload.listens[0])
    if (!listen.success) return IDLE

    const { artist_name, track_name } = listen.data.track_metadata
    return { artist: artist_name, isPlaying: true, title: track_name }
}
