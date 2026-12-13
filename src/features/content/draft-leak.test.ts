import { expect, test, vi } from 'vitest'

vi.mock(import('#site/content'), async importOriginal => {
    const real = await importOriginal()
    const published = real.posts[0]

    if (!published) {
        throw new Error('fixture: no published post')
    }

    return {
        ...real,
        posts: [
            ...real.posts,
            {
                ...published,
                draft: true,
                path: '/blog/secret-draft',
                slug: 'secret-draft',
                title: 'Secret Draft Title',
            },
        ],
    }
})

const { default: sitemap } = await import('@/app/sitemap')
const { buildRss } = await import('./rss')
const { getPostBySlug, getPublishedPosts } = await import('./content')
const { posts } = await import('#site/content')

test('the mocked content holds the draft fixture', () => {
    expect(posts.some(post => post.slug === 'secret-draft')).toBe(true)
})

test('a draft post never reaches the RSS feed', () => {
    const xml = buildRss()

    expect(xml).not.toContain('secret-draft')
    expect(xml).not.toContain('Secret Draft Title')
})

test('a draft post never reaches the sitemap', () => {
    const urls = sitemap().map(entry => entry.url)

    expect(urls.some(url => url.includes('secret-draft'))).toBe(false)
})

test('a draft post cannot be resolved by slug or listed', () => {
    expect(getPostBySlug('secret-draft')).toBeUndefined()
    expect(getPublishedPosts().map(post => post.slug)).not.toContain(
        'secret-draft'
    )
})
