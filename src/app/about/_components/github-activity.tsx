import { ExternalLink } from '@/components/external-link'
import { SectionHeading } from '@/components/section-heading'
import { getRecentRepos, github } from '@/features/content/content'
import { formatDate } from '@/lib/format'

import { ContributionCalendar } from './contribution-calendar'

const RECENT_REPOS = 6

export function GithubActivity() {
    return (
        <div className="space-y-6">
            <SectionHeading number="06" title="activity" />
            <div className="overflow-x-auto">
                <ContributionCalendar data={github.contributions} />
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
                {getRecentRepos(RECENT_REPOS).map(repo => (
                    <li className="space-y-1" key={repo.url}>
                        <ExternalLink href={repo.url} showArrow>
                            {repo.name}
                        </ExternalLink>
                        {repo.description ? (
                            <p className="text-muted-foreground text-sm">
                                {repo.description}
                            </p>
                        ) : null}
                        <p className="text-muted-foreground text-xs">
                            {[
                                repo.language,
                                `★ ${repo.stars}`,
                                `pushed ${formatDate(repo.pushedAt)}`,
                            ]
                                .filter(Boolean)
                                .join(' · ')}
                        </p>
                    </li>
                ))}
            </ul>
        </div>
    )
}
