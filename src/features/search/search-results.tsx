'use client'

import Link from 'next/link'

import { LINK_CLASS } from '@/lib/link-class'

import { useSiteSearch } from './use-site-search'

interface SearchResultsProps {
    query: string
}

export function SearchResults({ query }: SearchResultsProps) {
    const { hits, loading } = useSiteSearch(query)

    if (!query.trim()) {
        return <p>usage: search &lt;words&gt;</p>
    }

    if (hits.length === 0) {
        return (
            <p className="text-muted-foreground">
                {loading ? 'searching…' : `no matches for “${query}”`}
            </p>
        )
    }

    return (
        <ul className="space-y-1">
            {hits.map(hit => (
                <li key={hit.url}>
                    <Link className={LINK_CLASS} href={hit.url}>
                        {hit.title}
                    </Link>
                </li>
            ))}
        </ul>
    )
}
