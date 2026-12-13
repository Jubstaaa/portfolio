import { useEffect, useState } from 'react'

import { type SearchHit, searchSite } from './pagefind'

interface SiteSearch {
    hits: SearchHit[]
    loading: boolean
}

const resolved = new Map<string, SearchHit[]>()

export function useSiteSearch(query: string): SiteSearch {
    const [latest, setLatest] = useState<SearchHit[]>([])
    const term = query.trim()

    useEffect(() => {
        if (!term || resolved.has(term)) {
            return
        }

        let current = true

        const settle = (hits: SearchHit[]) => {
            resolved.set(term, hits)

            if (current) {
                setLatest(hits)
            }
        }

        searchSite(term)
            .then(found => {
                if (found) {
                    settle(found)
                }
            })
            .catch((error: unknown) => {
                console.error('search: index unavailable', error)
                settle([])
            })

        return () => {
            current = false
        }
    }, [term])

    if (!term) {
        return { hits: [], loading: false }
    }

    const hits = resolved.get(term)

    return hits ? { hits, loading: false } : { hits: latest, loading: true }
}
