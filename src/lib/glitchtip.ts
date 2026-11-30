import type { ErrorEvent } from '@sentry/nextjs'

import * as Sentry from '@sentry/nextjs'

const SESSION_INTEGRATIONS = new Set([
    'BrowserSession',
    'Http.Server',
    'ProcessSession',
])

const NOISY_ERRORS = [
    'ResizeObserver loop completed with undelivered notifications.',
    'ResizeObserver loop limit exceeded',
    'AbortError',
    'The operation was aborted',
    'The user aborted a request',
    'Non-Error promise rejection captured',
]

const BROWSER_EXTENSION_URLS = [
    /^chrome-extension:\/\//,
    /^moz-extension:\/\//,
    /^safari(-web)?-extension:\/\//,
]

export function initGlitchtip(dsn: string | undefined): void {
    if (!dsn) return
    Sentry.init({
        beforeSend: scrubEvent,
        dataCollection: {
            cookies: false,
            httpBodies: [],
            httpHeaders: false,
            urlQueryParams: false,
            userInfo: false,
        },
        denyUrls: BROWSER_EXTENSION_URLS,
        dsn,
        environment: process.env.NODE_ENV,
        ignoreErrors: NOISY_ERRORS,
        integrations: defaults =>
            defaults.filter(({ name }) => !SESSION_INTEGRATIONS.has(name)),
        release: process.env.NEXT_PUBLIC_GIT_SHA,
        sendClientReports: false,
    })
}

export function reportRenderError(error: unknown): void {
    if (error instanceof Error && isReportedByServer(error)) return
    Sentry.captureException(error)
}

export function scrubEvent(event: ErrorEvent): ErrorEvent {
    const { request } = event
    if (request?.url) request.url = stripQuery(request.url)
    if (request) {
        delete request.cookies
        delete request.headers
        delete request.query_string
        delete request.data
    }
    delete event.user
    delete event.server_name
    delete event.breadcrumbs
    return event
}

function isReportedByServer(error: Error & { digest?: string }): boolean {
    return typeof error.digest === 'string'
}

function stripQuery(url: string): string {
    return url.split(/[?#]/, 1)[0] ?? url
}
