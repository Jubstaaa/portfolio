import Link from 'next/link'

import type { Post } from '@/features/content/content'

interface SeriesNavProps {
    current: Post
    parts: Post[]
}

export function SeriesNav({ current, parts }: SeriesNavProps) {
    const index = parts.findIndex(part => part.slug === current.slug)

    return (
        <nav
            aria-label={`Series: ${current.series ?? ''}`}
            className="hairline space-y-2 rounded-md border p-4 text-sm"
            data-pagefind-ignore>
            <p className="label-caps text-muted-foreground">
                series · {current.series} · part {index + 1} of {parts.length}
            </p>
            <ol className="marker:text-muted-foreground list-decimal space-y-1 pl-5">
                {parts.map(part => (
                    <li key={part.slug}>
                        {part.slug === current.slug ? (
                            <span
                                aria-current="page"
                                className="text-foreground">
                                {part.title}
                            </span>
                        ) : (
                            <Link
                                className="text-muted-foreground hover:text-accent transition-token"
                                href={part.path}>
                                {part.title}
                            </Link>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    )
}
