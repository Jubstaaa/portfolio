import type * as React from 'react'

import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Slot } from 'radix-ui'

const buttonVariants = cva(
    "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    {
        defaultVariants: {
            size: 'default',
            variant: 'outline',
        },
        variants: {
            size: {
                'default': 'h-9 text-sm',
                'icon': 'relative size-9 rounded-md',
                'icon-sm': 'size-7 rounded',
            },
            variant: {
                ghost: 'text-muted-foreground hover:text-foreground',
                outline:
                    'hairline border text-muted-foreground hover:text-foreground',
            },
        },
    }
)

function Button({
    asChild = false,
    className,
    size = 'default',
    variant = 'outline',
    ...props
}: React.ComponentProps<'button'> &
    VariantProps<typeof buttonVariants> & {
        asChild?: boolean
    }) {
    const Comp = asChild ? Slot.Root : 'button'

    return (
        <Comp
            className={cn(buttonVariants({ className, size, variant }))}
            data-size={size}
            data-slot="button"
            data-variant={variant}
            {...props}
        />
    )
}

export { Button, buttonVariants }
