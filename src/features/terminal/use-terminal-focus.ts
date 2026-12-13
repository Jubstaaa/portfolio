import { type RefObject, useEffect } from 'react'

const INTERACTIVE_SELECTOR =
    "a, button, input, textarea, select, [role='button']"

export function shouldRefocusInput(
    target: EventTarget | null,
    selectedText: string
) {
    if (selectedText) {
        return false
    }

    if (!(target instanceof HTMLElement)) {
        return false
    }

    if (!target.closest('#main')) {
        return false
    }

    return !target.closest(INTERACTIVE_SELECTOR)
}

export function useTerminalFocus(
    inputRef: RefObject<HTMLInputElement | null>,
    skipIntro: () => void
) {
    useEffect(() => {
        if (window.matchMedia('(pointer: fine)').matches) {
            inputRef.current?.focus({ preventScroll: true })
        }

        const handleDocumentClick = (event: MouseEvent) => {
            skipIntro()
            const selectedText = window.getSelection()?.toString() ?? ''

            if (!shouldRefocusInput(event.target, selectedText)) {
                return
            }

            inputRef.current?.focus({ preventScroll: true })
        }

        document.addEventListener('click', handleDocumentClick)

        return () => {
            document.removeEventListener('click', handleDocumentClick)
        }
    }, [inputRef, skipIntro])
}
