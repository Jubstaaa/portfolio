const YEAR_MONTH = /^\d{4}-(?:0[1-9]|1[0-2])$/

const monthFormat = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    timeZone: 'UTC',
    year: 'numeric',
})

export function formatDate(iso: string): string {
    return new Date(iso).toISOString().slice(0, 10)
}

export function formatMonth(value: string | undefined): string {
    if (!value) {
        return 'present'
    }

    if (!isYearMonth(value)) {
        throw new RangeError(`expected YYYY-MM, got "${value}"`)
    }

    return monthFormat.format(new Date(`${value}-01T00:00:00Z`)).toLowerCase()
}

export function isYearMonth(value: string): boolean {
    return YEAR_MONTH.test(value)
}
