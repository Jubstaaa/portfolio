import { describe, expect, test, vi } from 'vitest'

import { commands } from './commands'

function context() {
    return { getHistory: () => [], glitch: () => undefined, navigate: vi.fn() }
}

describe('cd', () => {
    test('navigates to a known page', () => {
        const ctx = context()

        void commands.cd?.run('blog', ctx)
        expect(ctx.navigate).toHaveBeenCalledWith('/blog')
    })

    test('does not navigate for a prototype key', () => {
        const ctx = context()

        void commands.cd?.run('constructor', ctx)
        expect(ctx.navigate).not.toHaveBeenCalled()
    })
})
