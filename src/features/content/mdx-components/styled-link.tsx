import type { AnchorHTMLAttributes } from 'react'

import { cn } from 'cn'
import Link from 'next/link'

import { LINK_CLASS } from '@/lib/link-class'

type StyledLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
    href: string
}

export function StyledLink({
    className,

    onClick: _onClick,
    onMouseEnter: _onMouseEnter,
    onTouchStart: _onTouchStart,
    ...props
}: StyledLinkProps) {
    return <Link className={cn(LINK_CLASS, className)} {...props} />
}
