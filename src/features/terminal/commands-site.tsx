import type { ReactNode } from 'react'

import { NavLinks } from '@/components/nav-links'
import { site } from '@/features/content/content'
import { handlePath } from '@/features/content/site'
import { NowPlaying } from '@/features/now-playing/now-playing'
import { SearchResults } from '@/features/search/search-results'

import type { CommandContext, TerminalCommand } from './command-helpers'

import { CommandLine } from './command-line'
import { HIDDEN_FILES } from './terminal-output.constants'
import { resolvePage } from './terminal-parser'

function goTo(args: string, ctx: CommandContext): ReactNode {
    const href = resolvePage(args)
    if (!href) {
        return (
            <CommandLine>{`cd: no such file or directory: ${args}`}</CommandLine>
        )
    }
    ctx.navigate(href)
    return null
}

export const siteCommands: Record<string, TerminalCommand> = {
    'cd': {
        description: 'go to a page — cd blog',
        run: goTo,
    },
    'clear': {
        description: 'clear the terminal',
        run: () => null,
    },
    'echo': {
        description: 'echo <text>',
        run: args => <p>{args}</p>,
    },
    'ls': {
        description: 'list pages',
        run: args => {
            const showAll = /(?:^|\s)-\w*a/.test(args)
            return (
                <>
                    {showAll ? (
                        <p className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-1">
                            {HIDDEN_FILES.map(file => (
                                <span key={file}>{file}</span>
                            ))}
                        </p>
                    ) : null}
                    <NavLinks />
                </>
            )
        },
    },
    'now-playing': {
        description: "what's on spotify right now",
        run: () => <NowPlaying />,
    },
    'open': {
        description: 'alias for cd',
        run: goTo,
    },
    'pwd': {
        description: 'print working directory',
        run: () => <p>{handlePath()}</p>,
    },
    'search': {
        description: 'search posts and projects — search hono',
        run: args => <SearchResults query={args} />,
    },
    'whoami': {
        description: 'who is this guy',
        run: () => (
            <>
                <p>{site.name}</p>
                <p className="text-muted-foreground">
                    {site.role} · {site.location}
                </p>
            </>
        ),
    },
}
