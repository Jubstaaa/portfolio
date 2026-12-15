import type { Metadata } from 'next'

import { Education } from '@/app/about/_components/education'
import { Experience } from '@/app/about/_components/experience'
import { Skills } from '@/app/about/_components/skills'
import { Stacks } from '@/app/about/_components/stacks'
import { PathBar } from '@/components/path-bar'
import { SectionHeading } from '@/components/section-heading'
import { site } from '@/features/content/content'
import { buildMetadata } from '@/features/content/seo'

export const metadata: Metadata = buildMetadata({
    description:
        'Software engineer based in Istanbul. Web and mobile apps, backend services, databases and infrastructure, mainly in TypeScript with C#/.NET. Currently studying Software Engineering.',
    keywords: [
        'ilker balcilar',
        'software engineer',
        'full-stack developer',
        'backend developer',
        'istanbul',
        'nextjs developer',
        'typescript',
        'react',
    ],
    path: '/about',
    title: 'About',
})

export default function AboutPage() {
    return (
        <>
            <PathBar meta={`${site.role} · ${site.location}`} segment="about" />
            <section className="container-default section-pad space-y-20">
                <div className="space-y-10">
                    <SectionHeading as="h1" number="01" title="bio" />
                    <div className="text-foreground space-y-4 leading-relaxed">
                        <p>
                            I&apos;m a software engineer based in Istanbul with
                            five years of experience building products end to
                            end: web and mobile apps, backend services and APIs,
                            databases and the infrastructure they run on. I work
                            mainly in TypeScript, and also ship in C#/.NET when
                            the product needs it. At Macellan I built fintech
                            products: the Box Office web panel, the JoyPort
                            customer wallet app and the company&apos;s React
                            component library. I&apos;m now open to new roles:
                            reach me at{' '}
                            <a
                                className="hover:text-accent transition-token underline underline-offset-4"
                                href={`mailto:${site.email}`}>
                                {site.email}
                            </a>
                            .
                        </p>
                        <p>
                            I like the infra side too: most of my projects run
                            as containers on a DigitalOcean droplet behind a
                            Cloudflare Tunnel, shipped with Kamal from GitHub
                            Actions.
                        </p>
                        <p>
                            In my spare time I build open-source developer tools
                            and publish them on npm, with a soft spot for
                            anything gaming-related.
                        </p>
                    </div>
                </div>

                <Experience />
                <Education />
                <Skills />
                <Stacks />
            </section>
        </>
    )
}
