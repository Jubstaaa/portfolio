import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
    env: {
        nextImageExportOptimizer_exportFolderName: 'optimized-images',
        nextImageExportOptimizer_exportFolderPath: 'out',
        nextImageExportOptimizer_generateAndUseBlurImages: 'false',
        nextImageExportOptimizer_imageFolderPath: 'public/images',
        nextImageExportOptimizer_quality: '75',
        nextImageExportOptimizer_remoteImageCacheTTL: '0',
        nextImageExportOptimizer_storePicturesInWEBP: 'true',
    },
    images: {
        deviceSizes: [640, 750, 828, 1080, 1200, 1920],
        loader: 'custom',
    },
    output: 'export',
    productionBrowserSourceMaps: true,
    transpilePackages: ['next-image-export-optimizer'],
}

export default nextConfig
