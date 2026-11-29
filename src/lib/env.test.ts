import { describe, expect, test } from 'bun:test'

import { getLastFmConfig } from './env'

describe('getLastFmConfig', () => {
    test('returns the pair when both are set', () => {
        expect(
            getLastFmConfig({ LASTFM_API_KEY: 'k', LASTFM_USERNAME: 'u' })
        ).toEqual({ apiKey: 'k', user: 'u' })
    })

    test('returns null when neither is set', () => {
        expect(getLastFmConfig({})).toBeNull()
        expect(
            getLastFmConfig({ LASTFM_API_KEY: '', LASTFM_USERNAME: '' })
        ).toBeNull()
    })

    test('throws when only one of the pair is set', () => {
        expect(() => getLastFmConfig({ LASTFM_API_KEY: 'k' })).toThrow()
        expect(() => getLastFmConfig({ LASTFM_USERNAME: 'u' })).toThrow()
    })
})
