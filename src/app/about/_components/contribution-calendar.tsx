'use client'

import { ActivityCalendar } from 'react-activity-calendar'

import type { GitHub } from '@/features/content/content'

const SCALE = [
    'var(--muted)',
    'color-mix(in oklch, var(--success) 30%, var(--muted))',
    'color-mix(in oklch, var(--success) 55%, var(--muted))',
    'color-mix(in oklch, var(--success) 80%, var(--muted))',
    'var(--success)',
]

interface ContributionCalendarProps {
    data: GitHub['contributions']
}

export function ContributionCalendar({ data }: ContributionCalendarProps) {
    return (
        <ActivityCalendar
            blockSize={11}
            data={data}
            fontSize={12}
            labels={{ totalCount: '{{count}} contributions in the last year' }}
            showWeekdayLabels={false}
            theme={{ dark: SCALE, light: SCALE }}
        />
    )
}
