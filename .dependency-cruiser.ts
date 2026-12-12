import type { IConfiguration } from 'dependency-cruiser'

const config: IConfiguration = {
    extends: '@jubstaa/config/dependency-cruiser',
    forbidden: [
        {
            from: { path: '^src/lib/' },
            name: 'lib-not-to-features',
            severity: 'error',
            to: { path: '^src/features/' },
        },
    ],
}

export default config
