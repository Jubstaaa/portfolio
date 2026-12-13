import { sentryOptions } from '@/lib/sentry'

if (sentryOptions.dsn) {
    void import('@sentry/nextjs').then(({ init }) => init(sentryOptions))
}
