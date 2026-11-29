import { expect, mock, test } from 'bun:test'

import * as real from '#site/content'

const published = real.posts[0]
if (!published) throw new Error('fixture: no published post')

const draft = {
    ...published,
    draft: true,
    path: '/blog/secret-draft',
    slug: 'secret-draft',
    title: 'Secret Draft Title',
}

void mock.module('#site/content', () => ({
    ...real,
    posts: [...real.posts, draft],
}))

const { default: sitemap } = await import('@/app/sitemap')
const { buildRss } = await import('./rss')
const { getPostBySlug, getPublishedPosts } = await import('./content')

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
