import { z } from 'zod'

const usernameSchema = z.string().trim().min(1).optional()

export function getListenBrainzUser(
    env: Record<string, string | undefined> = process.env
): null | string {
    return usernameSchema.parse(env.LISTENBRAINZ_USERNAME || undefined) ?? null
}
