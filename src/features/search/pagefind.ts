const PAGEFIND_PATH = '/pagefind/pagefind.js'
const MAX_HITS = 8

export interface SearchHit {
    excerpt: string
    title: string
    url: string
}

interface Pagefind {
    debouncedSearch: (term: string) => Promise<null | {
        results: { data: () => Promise<PagefindResultData> }[]
    }>
}

interface PagefindResultData {
    meta: { title?: string }
    plain_excerpt: string
    url: string
}

let runtime: Promise<Pagefind> | undefined

export async function searchSite(term: string): Promise<null | SearchHit[]> {
    const pagefind = await loadPagefind()
    const search = await pagefind.debouncedSearch(term)
    if (!search) return null

    const pages = await Promise.all(
        search.results.slice(0, MAX_HITS).map(result => result.data())
    )
    return pages.map(page => ({
        excerpt: page.plain_excerpt,
        title: page.meta.title ?? cleanUrl(page.url),
        url: cleanUrl(page.url),
    }))
}

function cleanUrl(url: string): string {
    return url.replace(/\.html$/, '')
}

function loadPagefind(): Promise<Pagefind> {
    // eslint-disable-next-line no-comments/disallowComments -- the hint tells Turbopack the pagefind bundle is generated after the build and loaded by the browser
    runtime ??= import(/* turbopackIgnore: true */ PAGEFIND_PATH)
    return runtime
}
