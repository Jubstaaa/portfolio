import { graphql } from '@octokit/graphql'
import { writeFile } from 'node:fs/promises'
import { z } from 'zod'

const LOGIN = 'Jubstaaa'
const OUTPUT = 'content/data/github.json'

const LEVELS = {
    FIRST_QUARTILE: 1,
    FOURTH_QUARTILE: 4,
    NONE: 0,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
} as const

const QUERY = `query ($login: String!) {
    user(login: $login) {
        contributionsCollection {
            contributionCalendar {
                totalContributions
                weeks { contributionDays { contributionCount contributionLevel date } }
            }
        }
        repositories(first: 100, privacy: PUBLIC, ownerAffiliations: OWNER, isFork: false, orderBy: { direction: DESC, field: PUSHED_AT }) {
            nodes { description isArchived name primaryLanguage { name } pushedAt stargazerCount url }
        }
    }
}`

const responseSchema = z.object({
    user: z.object({
        contributionsCollection: z.object({
            contributionCalendar: z.object({
                totalContributions: z.number(),
                weeks: z.array(
                    z.object({
                        contributionDays: z.array(
                            z.object({
                                contributionCount: z.number(),
                                contributionLevel: z.enum(
                                    Object.keys(LEVELS) as [
                                        keyof typeof LEVELS,
                                        ...(keyof typeof LEVELS)[],
                                    ]
                                ),
                                date: z.string(),
                            })
                        ),
                    })
                ),
            }),
        }),
        repositories: z.object({
            nodes: z.array(
                z.object({
                    description: z.string().nullable(),
                    isArchived: z.boolean(),
                    name: z.string(),
                    primaryLanguage: z.object({ name: z.string() }).nullable(),
                    pushedAt: z.string(),
                    stargazerCount: z.number(),
                    url: z.url(),
                })
            ),
        }),
    }),
})

const { GITHUB_TOKEN: token } = z
    .object({ GITHUB_TOKEN: z.string().min(1) })
    .parse(process.env)

const { user } = responseSchema.parse(
    await graphql(QUERY, {
        headers: { authorization: `token ${token}` },
        login: LOGIN,
    })
)
const calendar = user.contributionsCollection.contributionCalendar

const data = {
    contributions: calendar.weeks.flatMap(week =>
        week.contributionDays.map(day => ({
            count: day.contributionCount,
            date: day.date,
            level: LEVELS[day.contributionLevel],
        }))
    ),
    login: LOGIN,
    repos: user.repositories.nodes
        .filter(repo => !repo.isArchived)
        .map(repo => ({
            description: repo.description ?? '',
            language: repo.primaryLanguage?.name ?? '',
            name: repo.name,
            pushedAt: repo.pushedAt,
            stars: repo.stargazerCount,
            url: repo.url,
        })),
    totalContributions: calendar.totalContributions,
}

await writeFile(OUTPUT, `${JSON.stringify(data, null, 4)}\n`)
console.log(
    `wrote ${OUTPUT}: ${data.repos.length} repos, ${data.totalContributions} contributions`
)
