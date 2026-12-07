import { useQuery } from '@tanstack/react-query'

import { getSocialHref } from '@/features/content/content'

import type { NowPlayingPayload } from './now-playing.types'

import { parsePlayingNow, PLAYING_NOW_URL } from './listen-brainz'

const SPOTIFY_PROFILE_URL = getSocialHref('Spotify')

const UPSTREAM_TIMEOUT_MS = 3000

export async function fetchNowPlaying(): Promise<NowPlayingPayload> {
    try {
        const res = await fetch(PLAYING_NOW_URL, {
            signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
        })
        if (!res.ok) throw new Error(`now-playing: HTTP ${res.status}`)

        const track = parsePlayingNow(await res.json())
        return track.isPlaying ? { ...track, url: SPOTIFY_PROFILE_URL } : track
    } catch (error) {
        console.error('now-playing: request failed', error)
        throw error
    }
}

export function useNowPlaying() {
    return useQuery<NowPlayingPayload>({
        queryFn: fetchNowPlaying,
        queryKey: ['now-playing'],
        refetchInterval: 30_000,
        refetchOnWindowFocus: false,
        retry: 1,
        staleTime: 30_000,
    })
}
