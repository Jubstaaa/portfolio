import type { ReactNode } from 'react'

import { cn } from 'cn'

interface ProseProps {
    children: ReactNode
    className?: string
}

export function Prose({ children, className }: ProseProps) {
    return <div className={cn('text-foreground', className)}>{children}</div>
}
