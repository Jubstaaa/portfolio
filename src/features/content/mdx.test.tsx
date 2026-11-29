import { compile } from '@mdx-js/mdx'
import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'

import { Mdx } from './mdx'

async function toCode(source: string) {
    return String(await compile(source, { outputFormat: 'function-body' }))
}

describe('Mdx', () => {
    test('renders compiled MDX and applies component overrides', async () => {
        const code = await toCode('# Hello\n\n<Badge />')
        const html = renderToStaticMarkup(
            <Mdx code={code} components={{ Badge: () => <b>ok</b> }} />
        )
        expect(html).toContain('Hello')
        expect(html).toContain('<b>ok</b>')
    })

    test('reuses the compiled component for identical code', async () => {
        const code = await toCode('plain text')
        expect(renderToStaticMarkup(<Mdx code={code} />)).toBe(
            renderToStaticMarkup(<Mdx code={code} />)
        )
    })
})
