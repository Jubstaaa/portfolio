import { expect, test } from 'bun:test'
import sharp from 'sharp'

import { imageSchema } from './image-schema'
import { PUBLIC_DIR, readImageBytes } from './image-source'

const COVER = '/images/projects/bishy/cover.webp'

test('stamps the intrinsic size on a content image', async () => {
    const { height, width } = await sharp(
        await readImageBytes(COVER, PUBLIC_DIR)
    ).metadata()
    expect(await imageSchema.parseAsync({ alt: 'a', src: COVER })).toEqual({
        alt: 'a',
        height,
        src: COVER,
        width,
    })
})

test.each(['https://example.com/a.png', 'a.png', '/other/a.png'])(
    'rejects %p, which is not a content image',
    async src => {
        expect(
            await imageSchema.safeParseAsync({ alt: 'a', src })
        ).toMatchObject({ success: false })
    }
)
