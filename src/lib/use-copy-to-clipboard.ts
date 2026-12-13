import { useCallback, useEffect, useRef, useState } from 'react'
import { useCopyToClipboard as useClipboardWriter } from 'usehooks-ts'

export type CopyStatus = 'copied' | 'failed' | 'idle'

const RESET_AFTER_MS = 1600

export function useCopyToClipboard() {
    const [, writeText] = useClipboardWriter()
    const [status, setStatus] = useState<CopyStatus>('idle')
    const timeoutRef = useRef<null | ReturnType<typeof setTimeout>>(null)

    useEffect(
        () => () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current)
            }
        },
        []
    )

    const copy = useCallback(
        (text: string) => {
            void writeText(text).then(written => {
                setStatus(written ? 'copied' : 'failed')

                if (timeoutRef.current) {
                    clearTimeout(timeoutRef.current)
                }

                timeoutRef.current = setTimeout(() => {
                    setStatus('idle')
                }, RESET_AFTER_MS)
            })
        },
        [writeText]
    )

    return { copy, status }
}
