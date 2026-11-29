import { expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'

import { useTerminalInput } from './use-terminal-input'

function InputProbe() {
    const { input } = useTerminalInput({
        glitch: () => undefined,
        navigate: () => undefined,
        skipIntro: () => undefined,
    })
    return <input readOnly value={input} />
}

test('the terminal input starts empty', () => {
    expect(renderToStaticMarkup(<InputProbe />)).toContain('value=""')
})
