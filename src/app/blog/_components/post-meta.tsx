import { formatDate } from '@/lib/format'

interface PostMetaProps {
    category: string
    date: string
    readingTime: number
}

export function PostMeta({ category, date, readingTime }: PostMetaProps) {
    return (
        <>
            <span className="font-mono tracking-tight">{formatDate(date)}</span>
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
