import { afterEach, beforeEach, expect, test } from 'bun:test'

import { shouldRefocusInput } from './use-terminal-focus'

class FakeElement {
    constructor(private readonly matches: string[]) {}

    closest(selector: string) {
        const hit = this.matches.some(match => selector.includes(match))
        return hit ? this : null
    }
}

const original = globalThis.HTMLElement

beforeEach(() => {
    Object.assign(globalThis, { HTMLElement: FakeElement })
})

afterEach(() => {
    Object.assign(globalThis, { HTMLElement: original })
})

test('refocuses on plain clicks inside the main area', () => {
    expect(shouldRefocusInput(new FakeElement(['#main']) as never, '')).toBe(
        true
    )
})

test('ignores clicks while text is selected', () => {
    expect(
        shouldRefocusInput(new FakeElement(['#main']) as never, 'selected')
    ).toBe(false)
})

test('ignores clicks outside the main area', () => {
    expect(shouldRefocusInput(new FakeElement([]) as never, '')).toBe(false)
})

test('ignores clicks on interactive elements', () => {
    expect(
        shouldRefocusInput(new FakeElement(['#main', 'button']) as never, '')
    ).toBe(false)
})

test('ignores non-element targets', () => {
    expect(shouldRefocusInput(null, '')).toBe(false)
    expect(shouldRefocusInput({} as EventTarget, '')).toBe(false)
})
