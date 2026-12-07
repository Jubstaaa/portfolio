import type { Metadata } from 'next'

import { PostMeta } from '@/app/blog/_components/post-meta'
import { PathBar } from '@/components/path-bar'
import { SectionHeading } from '@/components/section-heading'
import { getPublishedPosts } from '@/features/content/content'
import { ContentCard } from '@/features/content/content-card'
import { buildMetadata } from '@/features/content/seo'

export const metadata: Metadata = buildMetadata({
    description:
        'Writing on software engineering, TypeScript, Next.js, performance, and developer tooling — plus occasional posts about games and anime.',
    keywords: [
        'ilker balcilar blog',
        'software engineering',
        'nextjs tutorial',
        'typescript tips',
        'developer tools',
        'web performance',
    ],
    path: '/blog',
    title: 'Blog',
})

export default function BlogListPage() {
    const posts = getPublishedPosts()

    return (
        <>
            <PathBar
                meta={`${posts.length} ${posts.length === 1 ? 'post' : 'posts'}`}
                segment="blog"
            />
            <section className="container-default section-pad space-y-10">
                <SectionHeading
                    as="h1"
                    description="Notes on software engineering, performance, and tooling."
                    number="01"
                    title="blog"
                />
                {posts.length === 0 ? (
                    <p className="text-muted-foreground text-sm">
                        <span aria-hidden className="mr-1 select-none">
                            →
                        </span>
                        no posts yet
                    </p>
                ) : (
                    <ol className="divide-border hairline flex flex-col divide-y border-t">
                        {posts.map(post => (
                            <li key={post.slug}>
                                <ContentCard
                                    description={post.description}
                                    href={post.path}
                                    meta={
                                        <PostMeta
                                            category={post.category}
                                            date={post.date}
                                            readingTime={
                                                post.metadata.readingTime
                                            }
                                        />
                                    }
                                    title={post.title}
                                    {...(post.tags.length > 0
                                        ? {
                                              tags: post.tags.map(t => (
                                                  <span key={t}>#{t}</span>
                                              )),
                                          }
                                        : {})}
                                />
                            </li>
                        ))}
                    </ol>
                )}
            </section>
        </>
    )
}
