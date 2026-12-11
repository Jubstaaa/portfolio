import { expect, mock, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'

void mock.module('next/navigation', () => ({
    usePathname: () => '/',
    useRouter: () => ({ push: () => undefined }),
}))

const { Nav } = await import('./nav')

test('renders one search dialog, so Cmd+K opens a single one', () => {
    const html = renderToStaticMarkup(<Nav />)
    const triggers = html.match(/aria-label="Search posts and projects"/g) ?? []
    expect(triggers).toHaveLength(1)
})
