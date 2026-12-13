import Link from 'next/link'

import type { Post } from '@/features/content/content'

import { SectionHeading } from '@/components/section-heading'

import { PostMeta } from './post-meta'

interface RelatedPostsProps {
    posts: Post[]
}

export function RelatedPosts({ posts }: RelatedPostsProps) {
    if (posts.length === 0) {
        return null
    }

    return (
        <aside aria-label="Related posts" className="space-y-4">
            <SectionHeading title="related" />
            <ul className="space-y-4">
                {posts.map(post => (
                    <li key={post.slug}>
                        <Link
                            className="group block space-y-1"
                            href={post.path}>
                            <span className="text-muted-foreground flex flex-wrap items-center gap-x-3 text-xs">
                                <PostMeta
                                    category={post.category}
                                    date={post.date}
                                    readingTime={post.metadata.readingTime}
                                />
                            </span>
                            <span className="text-foreground group-hover:text-accent transition-token block">
                                {post.title}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </aside>
    )
}
