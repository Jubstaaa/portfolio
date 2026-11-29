import { Anchor } from './anchor'
import { Note, Warn } from './callout'
import { CodeBlock } from './code-block'
import { Img } from './image'
import { Li, Ol, Ul } from './list'
import { Table, Tbody, Td, Th, Thead, Tr } from './table'
import { Blockquote, Em, Hr, InlineCode, makeHeading, P, Strong } from './text'

const H2 = makeHeading('h2')
const H3 = makeHeading('h3')
const H4 = makeHeading('h4')
const H5 = makeHeading('h5')
const H6 = makeHeading('h6')

export const mdxComponents = {
    a: Anchor,
    blockquote: Blockquote,
    code: InlineCode,
    em: Em,
    h2: H2,
    h3: H3,
    h4: H4,
    h5: H5,
    h6: H6,
    hr: Hr,
    img: Img,
    li: Li,
    Note,
    ol: Ol,
    p: P,
    pre: CodeBlock,
    strong: Strong,
    table: Table,
    tbody: Tbody,
    td: Td,
    th: Th,
    thead: Thead,
    tr: Tr,
    ul: Ul,
    Warn,
} as const
