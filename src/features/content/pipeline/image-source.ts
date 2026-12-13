import { readFile } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'

export const CONTENT_IMAGE_PREFIX = '/images/'

export const PUBLIC_DIR = resolve(process.cwd(), 'public')

export async function readImageBytes(
    src: string,
    root: string = PUBLIC_DIR
): Promise<Buffer> {
    const file = resolve(join(root, src))

    if (
        !src.startsWith(CONTENT_IMAGE_PREFIX) ||
        relative(join(root, CONTENT_IMAGE_PREFIX), file).startsWith('..')
    ) {
        throw new Error(
            `${src}: content images live under ${CONTENT_IMAGE_PREFIX}`
        )
    }

    try {
        return await readFile(file)
    } catch (cause) {
        throw new Error(`image not found: ${src} (expected at ${file})`, {
            cause,
        })
    }
}
