import type { MDXModule } from 'mdx/types'
import type { ElementType } from 'react'

import { runSync } from '@mdx-js/mdx'
import * as runtime from 'react/jsx-runtime'

import { mdxComponents } from '@/features/content/mdx-components/mdx-components'

interface MdxProps {
    code: string
    components?: Record<string, ElementType>
}

const cache = new Map<string, MDXModule['default']>()

export function Mdx({ code, components }: MdxProps) {
    const Content = getComponent(code)

    // eslint-disable-next-line react-hooks/static-components -- the compiled component is memoized by code hash, not constructed per render
    return <Content components={{ ...mdxComponents, ...components }} />
}

function getComponent(code: string): MDXModule['default'] {
    const cached = cache.get(code)

    if (cached) {
        return cached
    }

    const Component = runSync(code, { ...runtime }).default

    cache.set(code, Component)

    return Component
}
