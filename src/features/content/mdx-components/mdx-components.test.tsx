import { expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'

import { mdxComponents } from './mdx-components'

const {
    h2: H2,
    Note,
    table: Table,
    tbody: Tbody,
    td: Td,
    tr: Tr,
    ul: Ul,
    Warn,
} = mdxComponents

test('tables stay wrapped in a focusable scroll region', () => {
    const html = renderToStaticMarkup(
        <Table>
            <Tbody>
                <Tr>
                    <Td>cell</Td>
                </Tr>
            </Tbody>
        </Table>
    )
    expect(html).toContain('role="region"')
    expect(html).toContain('<td')
})

test('callouts carry their tone and default label', () => {
    expect(renderToStaticMarkup(<Note>body</Note>)).toContain(
        'data-callout="note"'
    )
    const warn = renderToStaticMarkup(<Warn label="careful">body</Warn>)
    expect(warn).toContain('data-callout="warn"')
    expect(warn).toContain('careful')
})

test('bullet lists keep the arrow marker attribute and headings keep their class', () => {
    expect(
        renderToStaticMarkup(
            <Ul>
                <li>x</li>
            </Ul>
        )
    ).toContain('data-mdx-list="bullet"')
    expect(renderToStaticMarkup(<H2 id="a">t</H2>)).toContain('text-lg')
})

test('pre blocks render through the code block', () => {
    expect(mdxComponents.pre.name).toBe('CodeBlock')
})
