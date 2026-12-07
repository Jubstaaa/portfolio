import * as Sentry from '@sentry/nextjs'

import { getListenBrainzUser } from '@/lib/env'
import { initGlitchtip } from '@/lib/glitchtip'

export function register(): void {
    initGlitchtip(process.env.GLITCHTIP_DSN)
    if (!getListenBrainzUser()) {
        console.warn(
            'now-playing: LISTENBRAINZ_USERNAME is unset; the widget always reports idle'
        )
    }
}

export const onRequestError = Sentry.captureRequestError
