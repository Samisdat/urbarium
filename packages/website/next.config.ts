import { withWyw } from '@wyw-in-js/nextjs';

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    // Fully static, no server and no API (ADR 0012).
    output: 'export',
    images: { unoptimized: true },
    transpilePackages: ['@urbarium/data', '@urbarium/grid', '@urbarium/scene', '@urbarium/tiles'],
};

export default withWyw(nextConfig);
