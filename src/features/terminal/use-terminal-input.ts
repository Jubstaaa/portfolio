import type { KeyboardEvent } from 'react'

import { useState } from 'react'

import { runCommand } from './run-command'
import {
    appendEntry,
    clearTerminal,
    getSessionState,
    pushHistory,
    useTerminalSession,
} from './terminal-session'
import { useCommandHistory } from './use-command-history'
import { useTabCompletion } from './use-tab-completion'

interface UseTerminalInputOptions {
    glitch: () => void
    navigate: (href: string) => void
    skipIntro: () => void
}

export function useTerminalInput({
    glitch,
    navigate,
    skipIntro,
}: UseTerminalInputOptions) {
    const { history } = useTerminalSession()
    const [input, setInput] = useState('')

    const { handleArrowDown, handleArrowUp, resetHistoryNavigation } =
        useCommandHistory({ history, input, setInput })
    const { complete, resetCompletion } = useTabCompletion({
        appendEntry,
        input,
        setInput,
    })

    const execute = (raw: string) => {
        resetHistoryNavigation()

        const result = runCommand(raw, {
            getHistory: () => [...getSessionState().history],
            glitch,
            navigate,
        })

        if (result.kind === 'empty') {
            appendEntry('', null)

            return
        }

        pushHistory(result.command)

        if (result.kind === 'clear') {
            clearTerminal()

            return
        }

        appendEntry(result.command, result.output)
    }

    const handleChange = (value: string) => {
        resetCompletion()
        resetHistoryNavigation()
        setInput(value)
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        skipIntro()

        if (event.nativeEvent.isComposing) {
            return
        }

        if (event.key === 'Enter') {
            event.preventDefault()
            resetCompletion()
            execute(input)
            setInput('')

            return
        }

        if (event.key === 'Tab' && !event.shiftKey) {
            if (complete()) {
                event.preventDefault()
            }

            return
        }

        if (event.key === 'ArrowUp') {
            if (handleArrowUp(event)) {
                resetCompletion()
            }

            return
        }

        if (event.key === 'ArrowDown') {
            if (handleArrowDown(event)) {
                resetCompletion()
            }
        }
    }

    return { handleChange, handleKeyDown, input }
}
