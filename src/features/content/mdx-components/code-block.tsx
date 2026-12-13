'use client'

import { cn } from 'cn'
import { type HTMLAttributes, useCallback, useRef } from 'react'

import type { CopyStatus } from '@/lib/use-copy-to-clipboard'

import { CopyStatusIcon } from '@/components/copy-status-icon'
import { Button } from '@/components/ui/button'
import { useCopyToClipboard } from '@/lib/use-copy-to-clipboard'

const COPY_CODE_LABEL: Record<CopyStatus, string> = {
    copied: 'Copied',
    failed: 'Copy failed — select the code instead',
    idle: 'Copy code',
}

export function CodeBlock({
    children,
    className,
    ...rest
}: HTMLAttributes<HTMLPreElement>) {
    const preRef = useRef<HTMLPreElement>(null)
    const { copy, status } = useCopyToClipboard()

    const onCopy = useCallback(() => {
        const text = preRef.current?.innerText ?? ''

        if (!text) {
            return
        }

        copy(text)
    }, [copy])

    return (
        <div className="group relative my-6">
            <pre
                ref={preRef}
                className={cn(
                    'hairline bg-muted overflow-x-auto rounded-md border p-4 text-[0.85rem] leading-relaxed',
                    className
                )}
                {...rest}>
                {children}
            </pre>
            <Button
                aria-label={COPY_CODE_LABEL[status]}
                className="bg-background absolute top-2 right-2 opacity-0 transition-opacity duration-(--duration-fast) group-hover:opacity-100 focus-visible:opacity-100"
                size="icon-sm"
                onClick={onCopy}>
                <CopyStatusIcon status={status} />
            </Button>
        </div>
    )
}
