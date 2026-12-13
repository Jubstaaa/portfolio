'use client'

import { cn } from 'cn'
import { useRouter } from 'next/navigation'
import { type ReactNode, useEffect, useRef, useState } from 'react'

import { TerminalCaret } from '@/components/terminal-block/terminal-caret'
import { TerminalLine } from '@/components/terminal-block/terminal-line'

import { useTerminalSession } from './terminal-session'
import { useTerminalFocus } from './use-terminal-focus'
import { useTerminalInput } from './use-terminal-input'
import { useTerminalIntro } from './use-terminal-intro'

interface InteractiveTerminalProps {
    children?: ReactNode
    className?: string
}

export function InteractiveTerminal({
    children,
    className,
}: InteractiveTerminalProps) {
    const router = useRouter()

    const { cleared, entries } = useTerminalSession()

    const [glitching, setGlitching] = useState(false)
    const [focused, setFocused] = useState(false)

    const inputRef = useRef<HTMLInputElement>(null)

    const { playing: introPlaying, skipIntro } = useTerminalIntro()

    const { handleChange, handleKeyDown, input } = useTerminalInput({
        glitch: () => {
            setGlitching(true)
        },
        navigate: href => {
            router.push(href)
        },
        skipIntro,
    })

    useTerminalFocus(inputRef, skipIntro)

    useEffect(() => {
        if (entries.length === 0) {
            return
        }

        inputRef.current?.scrollIntoView({ block: 'nearest' })
    }, [entries])

    return (
        <div
            className={cn(
                'flex flex-col',
                glitching && 'terminal-glitch',
                className
            )}
            onAnimationEnd={event => {
                if (event.animationName === 'terminal-glitch') {
                    setGlitching(false)
                }
            }}>
            {cleared ? null : (
                <div
                    className="mb-3 flex flex-col gap-3"
                    data-terminal-intro={introPlaying || undefined}
                    data-terminal-static>
                    {children}
                </div>
            )}

            <div
                aria-live="polite"
                className="mb-3 flex flex-col gap-3 empty:mb-0">
                {entries.map(entry => (
                    <TerminalLine key={entry.id} command={entry.command}>
                        {entry.output}
                    </TerminalLine>
                ))}
            </div>

            <label className="flex cursor-default items-center">
                <TerminalCaret />
                <input
                    ref={inputRef}
                    aria-label="terminal input — type 'help' for commands"
                    autoCapitalize="off"
                    autoComplete="off"

                    autoCorrect="off"
                    className="text-foreground min-w-0 cursor-default bg-transparent p-0 caret-transparent outline-none!"
                    enterKeyHint="go"
                    id="terminal-input"
                    name="terminal-input"
                    spellCheck={false}
                    style={{ width: `${input.length}ch` }}
                    value={input}
                    onBlur={() => {
                        setFocused(false)
                    }}
                    onChange={event => {
                        handleChange(event.target.value)
                    }}
                    onFocus={() => {
                        setFocused(true)
                    }}
                    onKeyDown={handleKeyDown}
                />
                <span
                    aria-hidden
                    className={cn(
                        'shrink-0 select-none',
                        focused ? 'cursor-blink' : 'opacity-40'
                    )}>
                    _
                </span>
            </label>
        </div>
    )
}
