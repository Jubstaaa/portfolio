import { NextResponse } from 'next/server'

import type { NowPlayingPayload } from '@/features/now-playing/now-playing.schema'

import { getSocialHref } from '@/features/content/content'
import { fetchPlayingNow } from '@/features/now-playing/playing-now'
import { getListenBrainzUser } from '@/lib/env'

const SPOTIFY_PROFILE_URL = getSocialHref('Spotify')

const CACHE_HEADERS = {
    'Cache-Control':
        'public, max-age=15, s-maxage=30, stale-while-revalidate=60',
}

const NO_CACHE_HEADERS = { 'Cache-Control': 'no-store' }

export async function GET(): Promise<NextResponse> {
    const user = getListenBrainzUser()
    if (!user) return respond({ isPlaying: false }, NO_CACHE_HEADERS)

    try {
        const track = await fetchPlayingNow(user)
        return respond(
            track.isPlaying ? { ...track, url: SPOTIFY_PROFILE_URL } : track
        )
    } catch (error) {
        console.error('now-playing: upstream request failed', error)
        return respond({ isPlaying: false }, NO_CACHE_HEADERS)
    }
}

function respond(
    payload: NowPlayingPayload,
    headers: Record<string, string> = CACHE_HEADERS
): NextResponse {
    return NextResponse.json(payload, { headers })
}
