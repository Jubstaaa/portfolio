import * as Sentry from '@sentry/nextjs'

import { getLastFmConfig } from '@/lib/env'
import { initGlitchtip } from '@/lib/glitchtip'

export function register(): void {
    initGlitchtip(process.env.GLITCHTIP_DSN)
    if (!getLastFmConfig()) {
        console.warn(
            'now-playing: LASTFM_API_KEY and LASTFM_USERNAME are unset; the widget always reports idle'
        )
    }
}

export const onRequestError = Sentry.captureRequestError
