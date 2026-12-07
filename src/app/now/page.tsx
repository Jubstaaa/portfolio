import type { Metadata } from 'next'

import { PathBar } from '@/components/path-bar'
import { SectionHeading } from '@/components/section-heading'
import { now, site } from '@/features/content/content'
import { Mdx } from '@/features/content/mdx'
import { Prose } from '@/features/content/prose'
import { buildMetadata } from '@/features/content/seo'
import { formatDate } from '@/lib/format'
import { LINK_CLASS } from '@/lib/link-class'

export const metadata: Metadata = buildMetadata({
    description:
        'What İlker Balcılar is working on, learning and planning right now.',
    keywords: ['ilker balcilar now', 'now page', 'current projects'],
    path: '/now',
    title: 'Now',
})

export default function NowPage() {
    return (
        <>
            <PathBar
                meta={`updated ${formatDate(now.updated)} · ${site.location}`}
                segment="now"
            />
            <section className="container-default section-pad">
                <article
                    className="mx-auto max-w-3xl min-w-0 space-y-8"
                    data-pagefind-body
                    data-pagefind-meta="title:Now">
                    <SectionHeading
                        as="h1"
                        description="What I'm focused on at the moment."
                        number="01"
                        title="now"
                    />
                    <Prose>
                        <Mdx code={now.body} />
                    </Prose>
                    <p className="text-muted-foreground text-xs">
                        Updated {formatDate(now.updated)}. This is a{' '}
                        <a
                            className={LINK_CLASS}
                            href="https://nownownow.com/about"
                            rel="noreferrer noopener"
                            target="_blank">
                            now page
                        </a>
                        .
                    </p>
                </article>
            </section>
        </>
    )
}
