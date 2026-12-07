import { parsePlayingNow } from './listen-brainz'

const LISTENBRAINZ_API = 'https://api.listenbrainz.org/1/user'
const UPSTREAM_TIMEOUT_MS = 3000

const REVALIDATE_SECONDS = 30
const FAILURE_BACKOFF_SECONDS = 10

const MAX_UPSTREAM_BYTES = 64 * 1024

type PlayingNow = ReturnType<typeof parsePlayingNow>

let cached: null | { at: number; payload: PlayingNow } = null
let failed: null | { at: number; error: Error } = null
let inflight: null | Promise<PlayingNow> = null

export function fetchPlayingNow(user: string): Promise<PlayingNow> {
    if (cached && Date.now() - cached.at < REVALIDATE_SECONDS * 1000) {
        return Promise.resolve(cached.payload)
    }
    if (failed && Date.now() - failed.at < FAILURE_BACKOFF_SECONDS * 1000) {
        return Promise.reject(failed.error)
    }
    inflight ??= requestPlayingNow(user).finally(() => {
        inflight = null
    })
    return inflight
}

export function resetPlayingNowCache(): void {
    cached = null
    failed = null
    inflight = null
}

async function readCapped(res: Response): Promise<unknown> {
    const declared = Number(res.headers.get('content-length'))
    if (declared > MAX_UPSTREAM_BYTES) {
        throw new Error(`ListenBrainz declared ${declared} bytes`)
    }

    const bytes = new Uint8Array(await res.arrayBuffer())
    if (bytes.byteLength > MAX_UPSTREAM_BYTES) {
        throw new Error(`ListenBrainz sent ${bytes.byteLength} bytes`)
    }
    return JSON.parse(new TextDecoder().decode(bytes))
}

async function requestPlayingNow(user: string): Promise<PlayingNow> {
    try {
        const url = `${LISTENBRAINZ_API}/${encodeURIComponent(user)}/playing-now`
        const res = await fetch(url, {
            cache: 'no-store',
            signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
        })
        if (!res.ok) throw new Error(`ListenBrainz responded ${res.status}`)

        const payload = parsePlayingNow(await readCapped(res))
        cached = { at: Date.now(), payload }
        failed = null
        return payload
    } catch (error) {
        const reason = error instanceof Error ? error : new Error(String(error))
        failed = { at: Date.now(), error: reason }
        throw reason
    }
}
