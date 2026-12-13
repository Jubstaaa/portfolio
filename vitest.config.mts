import { defineConfig } from 'vitest/config'

export default defineConfig({
    resolve: { tsconfigPaths: true },
    test: {
        projects: [
            {
                extends: true,
                test: {
                    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
                    name: 'unit',
                },
            },
            {
                extends: true,
                test: {
                    include: ['e2e/site.smoke.ts'],
                    name: 'smoke',
                    testTimeout: 30_000,
                },
            },
            {
                extends: true,
                test: { include: ['e2e/edge.smoke.ts'], name: 'edge' },
            },
        ],
    },
})
