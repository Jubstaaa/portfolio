import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'

import { PostMeta } from './post-meta'

const base = {
    category: 'devops',
    date: '2026-10-19T00:00:00.000Z',
    readingTime: 9,
}

test('shows the updated date after the published date', () => {
    const markup = renderToStaticMarkup(
        <PostMeta {...base} updated="2026-12-15T00:00:00.000Z" />
    )

    expect(markup).toContain('<time')
    expect(markup).toContain('dateTime="2026-10-19"')
    expect(markup).toContain('updated <time')
    expect(markup).toContain('dateTime="2026-12-15"')
    expect(markup.indexOf('2026-10-19')).toBeLessThan(
        markup.indexOf('2026-12-15')
    )
})

test('leaves the updated date out when there is none', () => {
    expect(renderToStaticMarkup(<PostMeta {...base} />)).not.toContain(
        'updated'
    )
})

test('leaves the updated date out when it matches the published date', () => {
    expect(
        renderToStaticMarkup(<PostMeta {...base} updated={base.date} />)
    ).not.toContain('updated')
})
