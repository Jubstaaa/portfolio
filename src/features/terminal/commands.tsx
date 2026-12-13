import type { ReactNode } from 'react'

import type { CommandContext, TerminalCommand } from './command-helpers'

import { funCommands } from './commands-fun'
import { siteCommands } from './commands-site'

const STATIC_CTX: CommandContext = {
    getHistory: () => [],
    glitch: () => undefined,
    navigate: () => undefined,
}

export const commands: Record<string, TerminalCommand> = {
    ...funCommands,
    ...siteCommands,
    help: {
        description: 'list available commands',
        run: () => (
            <div className="space-y-0.5">
                {Object.entries(commands)
                    .filter(([, command]) => !command.hidden)
                    .map(([name, command]) => (
                        <p key={name}>
                            <span className="text-foreground inline-block w-[14ch]">
                                {name}
                            </span>
                            <span className="text-muted-foreground">
                                {command.description}
                            </span>
                        </p>
                    ))}
                <p className="text-muted-foreground pt-2 text-xs">
                    ...and a few undocumented ones. real terminals have hidden
                    corners.
                </p>
            </div>
        ),
    },
    history: {
        description: 'commands typed this session',
        run: (_args, ctx) => (
            <div className="space-y-0.5">
                {ctx.getHistory().map((entry, index) => (
                    <p key={index}>
                        <span className="text-muted-foreground inline-block w-[5ch]">
                            {index + 1}
                        </span>
                        {entry}
                    </p>
                ))}
            </div>
        ),
    },
}

export const COMMAND_NAMES = Object.entries(commands)
    .filter(([, command]) => !command.hidden)
    .map(([name]) => name)

export function renderCommandOutput(name: string, args = ''): ReactNode {
    const command = Object.hasOwn(commands, name) ? commands[name] : undefined

    if (!command) {
        throw new Error(`renderCommandOutput: unknown command '${name}'`)
    }

    return command.run(args, STATIC_CTX)
}
