import { getLastFmConfig } from '@/lib/env'

export function register(): void {
    if (!getLastFmConfig()) {
        console.warn(
            'now-playing: LASTFM_API_KEY and LASTFM_USERNAME are unset; the widget always reports idle'
        )
    }
}
