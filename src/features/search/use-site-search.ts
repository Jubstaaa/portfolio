import { useEffect, useState } from 'react'

import { type SearchHit, searchSite } from './pagefind'

export function useSiteSearch(query: string): SearchHit[] {
    const [hits, setHits] = useState<SearchHit[]>([])
    const term = query.trim()

    useEffect(() => {
        if (!term) return
        let current = true
        searchSite(term)
            .then(found => {
                if (current && found) setHits(found)
            })
            .catch((error: unknown) => {
                console.error('search: index unavailable', error)
            })
        return () => {
            current = false
        }
    }, [term])

    return term ? hits : []
}
