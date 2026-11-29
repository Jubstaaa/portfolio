import { z } from 'zod'

const lastFmSchema = z
    .object({
        LASTFM_API_KEY: z.string().trim().min(1).optional(),
        LASTFM_USERNAME: z.string().trim().min(1).optional(),
    })
    .refine(
        env => Boolean(env.LASTFM_API_KEY) === Boolean(env.LASTFM_USERNAME),
        {
            error: 'LASTFM_API_KEY and LASTFM_USERNAME must be set together',
        }
    )

export interface LastFmConfig {
    apiKey: string
    user: string
}

export function getLastFmConfig(
    env: Record<string, string | undefined> = process.env
): LastFmConfig | null {
    const parsed = lastFmSchema.parse({
        LASTFM_API_KEY: env.LASTFM_API_KEY || undefined,
        LASTFM_USERNAME: env.LASTFM_USERNAME || undefined,
    })
    if (!parsed.LASTFM_API_KEY || !parsed.LASTFM_USERNAME) return null
    return { apiKey: parsed.LASTFM_API_KEY, user: parsed.LASTFM_USERNAME }
}
