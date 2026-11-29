import { expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'

import { useCopyToClipboard } from './use-copy-to-clipboard'

function CopyProbe() {
    const { status } = useCopyToClipboard()
    return <i data-status={status} />
}

test('the copy status starts idle', () => {
    expect(renderToStaticMarkup(<CopyProbe />)).toContain('data-status="idle"')
})
