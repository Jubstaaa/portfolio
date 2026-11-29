import type { ReactNode } from 'react'

import { CommandLine } from './command-line'
import { CommandPre } from './command-pre'

export interface CommandContext {
    getHistory: () => string[]
    glitch: () => void
    navigate: (href: string) => void
}

export interface TerminalCommand {
    description: string
    hidden?: boolean
    run: (args: string, ctx: CommandContext) => ReactNode
}

export function line(text: string): TerminalCommand['run'] {
    return function LineRun() {
        return <CommandLine>{text}</CommandLine>
    }
}

export function pre(text: string): TerminalCommand['run'] {
    return function PreRun() {
        return <CommandPre>{text}</CommandPre>
    }
}
