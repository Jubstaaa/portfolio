import type { Element, Root } from 'hast'

import { mkdir, writeFile } from 'node:fs/promises'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import { expect, test } from 'vitest'

import { readImageDimensions, stampImageDimensions } from './image-dimensions'
import { PUBLIC_DIR, readImageBytes } from './image-source'

const COVER = '/images/projects/bishy/cover.webp'

function img(properties: Element['properties']): Element {
    return { children: [], properties, tagName: 'img', type: 'element' }
}

async function publicRoot(files: Record<string, Buffer | string>) {
    const root = await mkdtemp(join(tmpdir(), 'portfolio-images-'))

    await mkdir(join(root, 'images'))
    await Promise.all(
        Object.entries(files).map(([name, content]) =>
            writeFile(join(root, 'images', name), content)
        )
    )

    return root
}

test('reads the intrinsic size of an image', async () => {
    const png = await sharp({
        create: { background: '#000', channels: 3, height: 2, width: 3 },
    })
        .png()
        .toBuffer()
    const root = await publicRoot({ 'a.png': png })

    expect(await readImageDimensions('/images/a.png', root)).toEqual({
        height: 2,
        width: 3,
    })
})

test('stamps the intrinsic size on every body image', async () => {
    const { height, width } = await sharp(
        await readImageBytes(COVER, PUBLIC_DIR)
    ).metadata()
    const a = img({ src: COVER })
    const b = img({ src: COVER })

    await stampImageDimensions({ children: [a, b], type: 'root' })
    expect(a.properties).toMatchObject({ height, width })
    expect(b.properties).toMatchObject({ height, width })
})

test('keeps dimensions an author already wrote', async () => {
    const node = img({ height: 10, src: COVER, width: 20 })

    await stampImageDimensions({ children: [node], type: 'root' })
    expect(node.properties).toMatchObject({ height: 10, width: 20 })
})

test('fails the build on a body image that is not a content image', async () => {
    const tree: Root = {
        children: [img({ src: 'https://example.com/a.png' })],
        type: 'root',
    }
    const failure = await stampImageDimensions(tree).catch(
        (error: unknown) => error
    )

    expect(failure).toBeInstanceOf(Error)
    expect(String(failure)).toContain('/images/')
})

test('names the image when the file is not one', async () => {
    const root = await publicRoot({ 'broken.png': '<html>not an image</html>' })
    const failure = await readImageDimensions('/images/broken.png', root).catch(
        (error: unknown) => error
    )

    expect(String(failure)).toContain('/images/broken.png')
})
