'use client'

import { SearchIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useEventListener } from 'usehooks-ts'

import { Button } from '@/components/ui/button'
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command'

import { useSiteSearch } from './use-site-search'

export function SearchDialog() {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [query, setQuery] = useState('')
    const { hits, loading } = useSiteSearch(query)

    useEventListener('keydown', event => {
        if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
            event.preventDefault()
            setOpen(value => !value)
        }
    })

    return (
        <>
            <Button
                aria-keyshortcuts="Meta+K Control+K"
                aria-label="Search posts and projects"
                size="icon"
                variant="ghost"
                onClick={() => {
                    setOpen(true)
                }}>
                <SearchIcon />
            </Button>
            <CommandDialog
                description="Search posts and projects"
                open={open}
                title="Search"
                onOpenChange={setOpen}>
                <Command shouldFilter={false}>
                    <CommandInput
                        placeholder="grep posts and projects…"
                        value={query}
                        onValueChange={setQuery}
                    />
                    <CommandList>
                        {query.trim() ? (
                            <CommandEmpty>
                                {loading ? 'searching…' : 'no matches'}
                            </CommandEmpty>
                        ) : null}
                        {hits.map(hit => (
                            <CommandItem
                                key={hit.url}
                                value={hit.url}
                                onSelect={() => {
                                    setOpen(false)
                                    router.push(hit.url)
                                }}>
                                <div className="flex min-w-0 flex-col gap-1">
                                    <span className="text-foreground">
                                        {hit.title}
                                    </span>
                                    <span className="text-muted-foreground line-clamp-2 text-xs">
                                        {hit.excerpt}
                                    </span>
                                </div>
                            </CommandItem>
                        ))}
                    </CommandList>
                </Command>
            </CommandDialog>
        </>
    )
}
