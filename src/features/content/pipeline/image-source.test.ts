import { expect, test } from 'vitest'

import { PUBLIC_DIR, readImageBytes } from './image-source'

test('reads an image from public/', async () => {
    const bytes = await readImageBytes('/images/projects/bishy/cover.webp')

    expect(bytes.subarray(0, 4).toString('ascii')).toBe('RIFF')
})

test('fails the build on a missing image', async () => {
    const failure = await readImageBytes('/images/missing.webp').catch(
        (error: unknown) => error
    )

    expect(failure).toBeInstanceOf(Error)
    expect(String(failure)).toContain('/images/missing.webp')
})

test.each([
    '/images/../package.json',
    '/images/../../package.json',
    '/package.json',
    'images/projects/bishy/cover.webp',
])('refuses %p, which is outside the content image folder', async src => {
    const failure = await readImageBytes(src, PUBLIC_DIR).catch(
        (error: unknown) => error
    )

    expect(String(failure)).toContain('content images live under /images/')
})
