import { cn } from 'cn'
import ExportedImage from 'next-image-export-optimizer'

import {
    CONTENT_IMAGE_CLASS,
    CONTENT_IMAGE_SIZES,
    LCP_IMAGE_PROPS,
} from './content-image.constants'

interface ContentImageProps {
    alt: string
    className?: string
    height: number
    lcpCandidate?: boolean
    src: string
    width: number
}

export function ContentImage({
    alt,
    className,
    height,
    lcpCandidate = false,
    src,
    width,
}: ContentImageProps) {
    return (
        <ExportedImage
            alt={alt}
            className={cn(CONTENT_IMAGE_CLASS, className)}
            height={height}
            placeholder="empty"
            {...(lcpCandidate ? LCP_IMAGE_PROPS : {})}
            sizes={CONTENT_IMAGE_SIZES}
            src={src}
            width={width}
        />
    )
}
