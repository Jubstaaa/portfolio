import { formatDate } from '@/lib/format'

interface PostMetaProps {
    category: string
    date: string
    readingTime: number
    updated?: string | undefined
}

export function PostMeta({
    category,
    date,
    readingTime,
    updated,
}: PostMetaProps) {
    const published = formatDate(date)
    const revised = updated ? formatDate(updated) : undefined

    return (
        <>
            <time className="font-mono tracking-tight" dateTime={published}>
                {published}
            </time>
            {revised && revised !== published ? (
                <>
                    <span aria-hidden className="select-none">
                        ·
                    </span>
                    <span>
                        updated{' '}
                        <time
                            className="font-mono tracking-tight"
                            dateTime={revised}>
                            {revised}
                        </time>
                    </span>
                </>
            ) : null}
            <span aria-hidden className="select-none">
                ·
            </span>
            <span>{category}</span>
            <span aria-hidden className="select-none">
                ·
            </span>
            <span>{readingTime} min read</span>
        </>
    )
}
