import { describe, expect, test } from 'bun:test'

import { getListenBrainzUser } from './env'

describe('getListenBrainzUser', () => {
    test('returns the username when set', () => {
        expect(getListenBrainzUser({ LISTENBRAINZ_USERNAME: ' u ' })).toBe('u')
    })

    test('returns null when unset or empty', () => {
        expect(getListenBrainzUser({})).toBeNull()
        expect(getListenBrainzUser({ LISTENBRAINZ_USERNAME: '' })).toBeNull()
    })

    test('throws on a blank value', () => {
        expect(() =>
            getListenBrainzUser({ LISTENBRAINZ_USERNAME: '  ' })
        ).toThrow()
    })
})
