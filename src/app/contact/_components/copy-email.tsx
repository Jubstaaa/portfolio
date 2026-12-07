'use client'

import { cn } from 'cn'

import type { CopyStatus } from '@/lib/use-copy-to-clipboard'

import { CopyStatusIcon } from '@/components/copy-status-icon'
import { Button } from '@/components/ui/button'
import { LINK_CLASS } from '@/lib/link-class'
import { useCopyToClipboard } from '@/lib/use-copy-to-clipboard'

interface CopyEmailProps {
    className?: string
    email: string
}

const COPY_EMAIL_LABEL: Record<CopyStatus, string> = {
    copied: 'Email copied',
    failed: 'Copy failed — select the address instead',
    idle: 'Copy email',
}

export function CopyEmail({ className, email }: CopyEmailProps) {
    const { copy, status } = useCopyToClipboard()

    return (
        <div className={cn('inline-flex items-center gap-3', className)}>
            <a className={LINK_CLASS} href={`mailto:${email}`}>
                {email}
            </a>
            <Button
                aria-label={COPY_EMAIL_LABEL[status]}
                className="transition-token"
                onClick={() => {
                    copy(email)
                }}
                size="icon-sm">
                <CopyStatusIcon status={status} />
            </Button>
            <span
                aria-live="polite"
                className={cn(
                    'text-xs transition-opacity',
                    status === 'failed' ? 'text-destructive' : 'text-success',
                    status === 'idle' ? 'opacity-0' : 'opacity-100'
                )}>
                {status === 'failed' ? 'copy failed — select it' : 'copied'}
            </span>
        </div>
    )
}
