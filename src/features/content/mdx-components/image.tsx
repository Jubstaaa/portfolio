import type { ImgHTMLAttributes } from 'react'

import Image from 'next/image'

import {
    CONTENT_IMAGE_MAX_HEIGHT_CLASS,
    CONTENT_IMAGE_SIZES,
    LCP_IMAGE_PROPS,
} from '@/features/content/content-image.constants'
import { cdnUrl } from '@/lib/cdn'
import { cn } from '@/lib/utils'

export type ImgProps = ImgHTMLAttributes<HTMLImageElement> & {
    'data-priority'?: string
}

export function Img({
    alt = '',
    className,
    'data-priority': dataPriority,
    height,
    src,
    width,
}: ImgProps) {
    if (typeof src !== 'string') return null
    const resolvedSrc = cdnUrl(src)

    const priorityProps = dataPriority === 'true' ? LCP_IMAGE_PROPS : {}
    const w = Number(width) || undefined
    const h = Number(height) || undefined
    const sharedClassName = cn(
        'my-6',
        CONTENT_IMAGE_MAX_HEIGHT_CLASS,
        'w-full object-contain object-left',
        className
    )

    if (!w || !h) {
        throw new Error(
            `body image ${src} has no intrinsic size: it skipped the content pipeline (a JSX <img> in MDX does)`
        )
    }

    return (
        <Image
            alt={alt}
            height={h}
            src={resolvedSrc}
            width={w}
            {...priorityProps}
            className={cn(sharedClassName, 'h-auto')}
            sizes={CONTENT_IMAGE_SIZES}
        />
    )
}
