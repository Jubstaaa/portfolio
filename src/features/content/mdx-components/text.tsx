import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/utils'

const HEADING_CLASS = {
    h2: 'text-foreground mt-10 mb-3 text-lg font-semibold tracking-tight',
    h3: 'text-foreground mt-8 mb-2 text-base font-semibold tracking-tight',
    h4: 'text-foreground mt-6 mb-2 text-sm font-semibold tracking-tight',
    h5: 'text-foreground mt-6 mb-2 text-sm font-semibold tracking-tight',
    h6: 'text-muted-foreground mt-6 mb-2 text-sm font-semibold tracking-tight',
} as const

export function Blockquote({
    className,
    ...props
}: HTMLAttributes<HTMLQuoteElement>) {
    return (
        <blockquote
            className={cn(
                'text-muted-foreground font-mono-italic my-4 border-l-2 pl-4 italic before:content-none',
                className
            )}
            {...props}
        />
    )
}

export function Em({ className, ...props }: HTMLAttributes<HTMLElement>) {
    return (
        <em className={cn('font-mono-italic italic', className)} {...props} />
    )
}

export function Hr() {
    return <hr className="border-foreground my-8 border-t" />
}

export function InlineCode({
    className,
    ...props
}: HTMLAttributes<HTMLElement>) {
    return (
        <code
            className={cn(
                'bg-muted text-foreground rounded px-1.5 py-0.5 text-[0.9em]',
                className
            )}
            {...props}
        />
    )
}

export function makeHeading(tag: keyof typeof HEADING_CLASS) {
    const Tag = tag
    return function MdxHeading({
        className,
        ...props
    }: HTMLAttributes<HTMLHeadingElement>) {
        return <Tag className={cn(HEADING_CLASS[tag], className)} {...props} />
    }
}

export function P({
    className,
    ...props
}: HTMLAttributes<HTMLParagraphElement>) {
    return (
        <p
            className={cn('text-foreground mb-4 leading-relaxed', className)}
            {...props}
        />
    )
}

export function Strong({ className, ...props }: HTMLAttributes<HTMLElement>) {
    return (
        <strong
            className={cn('text-foreground font-semibold', className)}
            {...props}
        />
    )
}
