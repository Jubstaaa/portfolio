import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

const RULE = '─'.repeat(240)

interface BorderRowProps {
    label?: ReactNode
    left: string
    right: string
}

interface CalloutProps {
    children: ReactNode
    label?: string
    tone?: 'note' | 'warn'
}

type CalloutWrapperProps = Omit<CalloutProps, 'tone'>

export function Note({ children, label }: CalloutWrapperProps) {
    return (
        <Callout tone="note" {...(label !== undefined ? { label } : {})}>
            {children}
        </Callout>
    )
}

export function Warn({ children, label }: CalloutWrapperProps) {
    return (
        <Callout tone="warn" {...(label !== undefined ? { label } : {})}>
            {children}
        </Callout>
    )
}

function BorderRow({ label, left, right }: BorderRowProps) {
    return (
        <div className="text-muted-foreground flex items-baseline gap-2 text-sm leading-none">
            <span aria-hidden className="select-none">
                {left}
            </span>
            {label}
            <span
                aria-hidden
                className="term-rule flex-1 overflow-hidden whitespace-nowrap select-none">
                {RULE}
            </span>
            <span aria-hidden className="select-none">
                {right}
            </span>
        </div>
    )
}

function Callout({ children, label, tone = 'note' }: CalloutProps) {
    const labelText = label ?? tone
    const labelClass =
        tone === 'warn' ? 'text-warning' : 'text-muted-foreground'
    return (
        <aside
            className={cn('my-6 text-sm leading-relaxed', 'text-foreground')}
            data-callout={tone}>
            <BorderRow
                label={
                    <span className={cn('label-caps', labelClass)}>
                        {labelText}
                    </span>
                }
                left="╭─"
                right="╮"
            />
            <div className="px-1 py-3">{children}</div>
            <BorderRow left="╰" right="╯" />
        </aside>
    )
}
