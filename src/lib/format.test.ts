import { describe, expect, test } from 'bun:test'

import { formatDate, formatMonth, isYearMonth } from './format'

describe('formatMonth', () => {
    test('formats YYYY-MM as a short lowercase month', () => {
        expect(formatMonth('2024-03')).toBe('mar 2024')
        expect(formatMonth('2024-12')).toBe('dec 2024')
    })

    test('a missing value means ongoing', () => {
        expect(formatMonth(undefined)).toBe('present')
    })

    test.each(['2024', '2024-13', '2024-3', 'march 2024'])(
        'rejects %p',
        value => {
            expect(() => formatMonth(value)).toThrow()
        }
    )
})

describe('formatDate', () => {
    test('keeps the calendar date of a UTC ISO timestamp', () => {
        expect(formatDate('2026-04-20T00:00:00.000Z')).toBe('2026-04-20')
    })
})

describe('formatDate extras', () => {
    test('normalizes an offset timestamp to its UTC calendar date', () => {
        expect(formatDate('2026-04-20T23:30:00-03:00')).toBe('2026-04-21')
    })

    test('rejects an invalid timestamp', () => {
        expect(() => formatDate('not a date')).toThrow(RangeError)
    })
})

describe('isYearMonth', () => {
    test.each(['2024-01', '1999-12'])('accepts %p', value => {
        expect(isYearMonth(value)).toBe(true)
    })

    test.each(['2024-00', '2024-13', '24-01', '2024-1', '2024-01-01', ''])(
        'rejects %p',
        value => {
            expect(isYearMonth(value)).toBe(false)
        }
    )
})

describe('formatMonth across the year', () => {
    test('every month matches the short English name', () => {
        const names = [
            'jan',
            'feb',
            'mar',
            'apr',
            'may',
            'jun',
            'jul',
            'aug',
            'sep',
            'oct',
            'nov',
            'dec',
        ]
        names.forEach((name, index) => {
            const month = String(index + 1).padStart(2, '0')
            expect(formatMonth(`2024-${month}`)).toBe(`${name} 2024`)
        })
    })
})
